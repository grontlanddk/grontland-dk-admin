import {defineField, defineType} from 'sanity'

/* Pris / ydelse — одна позиция прайс-каталога сайта. Клиент правит цены/услуги
   ЗДЕСЬ, и они обновляются везде на сайте (калькулятор, страницы услуг, будущие
   SEO-страницы) — единый источник истины, без захардкоженных цен по страницам.
   Имена полей читаются фронтом 1:1 (см. src/lib/catalog) — не переименовывать.
   Требует serviceCategory. */
export const servicePrice = defineType({
  name: 'servicePrice',
  title: 'Прайс: позиция',
  type: 'document',
  fields: [
    defineField({
      name: 'titleDa',
      title: 'Название (датский, публичное)',
      type: 'string',
      description: 'Показывается на сайте — пиши точно как в КП.',
      validation: (r) => r.required(),
    }),
    defineField({
      name: 'titleRu',
      title: 'Название (рус, внутреннее)',
      type: 'string',
    }),
    defineField({
      name: 'category',
      title: 'Категория',
      type: 'reference',
      to: [{type: 'serviceCategory'}],
      validation: (r) => r.required(),
    }),
    defineField({
      name: 'group',
      title: 'Подгруппа (необязательно)',
      type: 'string',
      description: 'Напр. «Dræn og vandafledning» внутри Belægningsarbejde.',
    }),
    defineField({
      name: 'slug',
      title: 'Слаг',
      type: 'slug',
      options: {source: 'titleDa', maxLength: 96},
      validation: (r) => r.required(),
    }),
    defineField({
      name: 'unit',
      title: 'Единица',
      type: 'string',
      options: {
        list: [
          {title: 'm² (квадратный метр)', value: 'm2'},
          {title: 'lbm. (погонный метр)', value: 'lbm'},
          {title: 'stk. (штука / фикс. цена)', value: 'stk'},
          {title: 'time (час)', value: 'time'},
        ],
        layout: 'radio',
      },
      validation: (r) => r.required(),
    }),
    defineField({
      name: 'priceDkk',
      title: 'Цена (DKK за единицу)',
      type: 'number',
      validation: (r) => r.required().min(0),
    }),
    defineField({
      name: 'descriptionDa',
      title: 'Описание / спека (датский)',
      type: 'text',
      rows: 2,
      description: 'Короткая строка под названием (материалы, размеры, подготовка).',
    }),
    defineField({
      name: 'ekskl',
      title: 'Не включено (ekskl.)',
      type: 'string',
      description: 'Напр. «Levering og indkøb af planter» или «Stilladsleje».',
    }),
    defineField({
      name: 'tillaeg',
      title: 'Доп. опция (tillæg)',
      type: 'boolean',
      initialValue: false,
      description: 'Отметь, если это доплата к другой работе (напр. ручная выемка).',
    }),
    defineField({
      name: 'order',
      title: 'Порядок в категории',
      type: 'number',
      validation: (r) => r.required(),
    }),
    defineField({
      name: 'active',
      title: 'Активно (показывать на сайте)',
      type: 'boolean',
      initialValue: true,
    }),
  ],
  orderings: [
    {title: 'Порядок', name: 'orderAsc', by: [{field: 'order', direction: 'asc'}]},
  ],
  preview: {
    select: {title: 'titleDa', unit: 'unit', price: 'priceDkk', cat: 'category.titleDa'},
    prepare({title, unit, price, cat}) {
      return {title, subtitle: `${cat ?? '—'} · ${price} kr/${unit ?? '?'}`}
    },
  },
})

export default servicePrice
