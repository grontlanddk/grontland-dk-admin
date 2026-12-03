/**
 * Заливает прайс-каталог (serviceCategory + servicePrice) в датасет из
 * единого источника истины фронта: grontland-dk-frontend/src/lib/catalog/data.ts
 * (реальный прайс GRØNT LAND, DKK, 21.11 + 25.11). Идемпотентно:
 * детерминированные _id + createOrReplace, так что повторный прогон просто
 * обновляет документы. После заливки клиент правит цены в Studio
 * (Прайс: позиции), и фронт читает их на лету (revalidateTag "sanity").
 *
 * Требует: grontland-dk-frontend чекаут рядом (../../grontland-dk-frontend) и
 * Sanity-логин с доступом к проекту (см. --with-user-token).
 *
 * Dry-run (по умолчанию):  npx sanity exec scripts/seed-price-catalog.ts --with-user-token
 * Применить:               SEED_PRICE_CATALOG=1 npx sanity exec scripts/seed-price-catalog.ts --with-user-token
 */
import {getCliClient} from 'sanity/cli'

// Единый источник истины — тот же seed, что использует фронт как fallback.
import {seedCatalog} from '../../grontland-dk-frontend/src/lib/catalog/data'

const APPLY = process.env.SEED_PRICE_CATALOG === '1'
const client = getCliClient({apiVersion: '2025-08-15'})

/* ВАЖНО: _id с дефисом, НЕ с точкой. Анонимный read-грант датасета — это
   `_id in path("*")` (один сегмент, без точек). Точечные _id вроде
   `serviceCategory.foo` попадают только под `path("**")` → анониму read
   запрещён, и фронт (читает без токена) их не видит. Дефис держит _id
   односегментным и публично читаемым (как `service-*`, `project-*` в migrate.ts). */
const catId = (slug: string) => `serviceCategory-${slug}`
const priceId = (slug: string) => `servicePrice-${slug}`

/* Отбрасываем undefined-поля — Sanity не хранит их, а createOrReplace с
   undefined затирал бы иначе проставленное значение на пустое. */
function compact<T extends Record<string, unknown>>(obj: T): Partial<T> {
  return Object.fromEntries(Object.entries(obj).filter(([, v]) => v !== undefined)) as Partial<T>
}

async function run() {
  const {categories, prices} = seedCatalog

  const catDocs = categories.map((c) =>
    compact({
      _id: catId(c.slug),
      _type: 'serviceCategory',
      titleDa: c.titleDa,
      titleRu: c.titleRu,
      slug: {_type: 'slug', current: c.slug},
      blurbDa: c.blurbDa,
      order: c.order,
    }),
  )

  const priceDocs = prices.map((p) =>
    compact({
      _id: priceId(p.slug),
      _type: 'servicePrice',
      titleDa: p.titleDa,
      titleRu: p.titleRu,
      category: {_type: 'reference', _ref: catId(p.category)},
      group: p.group,
      slug: {_type: 'slug', current: p.slug},
      unit: p.unit,
      priceDkk: p.priceDkk,
      descriptionDa: p.descriptionDa,
      ekskl: p.ekskl,
      tillaeg: p.tillaeg,
      order: p.order,
      active: p.active,
    }),
  )

  console.log(`Категорий: ${catDocs.length}, позиций: ${priceDocs.length}`)

  if (!APPLY) {
    console.log('\nDRY-RUN — ничего не записано. Пример категории:')
    console.log(JSON.stringify(catDocs[0], null, 2))
    console.log('Пример позиции:')
    console.log(JSON.stringify(priceDocs[0], null, 2))
    console.log('\nЗапусти с SEED_PRICE_CATALOG=1, чтобы применить.')
    return
  }

  // Категории первыми — на них ссылаются позиции.
  const tx = client.transaction()
  for (const doc of [...catDocs, ...priceDocs]) tx.createOrReplace(doc as never)
  const res = await tx.commit()
  console.log(`Готово. Записано документов: ${res.results.length}`)
}

run().catch((err) => {
  console.error(err)
  process.exit(1)
})
