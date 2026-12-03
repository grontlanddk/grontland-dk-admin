import {defineField, defineType} from 'sanity'

/* Priskategori — верхнеуровневая группа в прайс-каталоге сайта
   (Havearbejde, Belægningsarbejde, …). Управляет вкладками калькулятора и
   группирует позиции servicePrice. Поля читаются фронтом 1:1 (titleDa,
   titleRu, slug.current, blurbDa, order) — имена менять нельзя. */
export const serviceCategory = defineType({
  name: 'serviceCategory',
  title: 'Прайс: категория',
  type: 'document',
  fields: [
    defineField({
      name: 'titleDa',
      title: 'Название (датский, публичное)',
      type: 'string',
      description: 'Показывается на сайте.',
      validation: (r) => r.required(),
    }),
    defineField({
      name: 'titleRu',
      title: 'Название (рус, внутреннее)',
      type: 'string',
      description: 'Только для админки — на сайте не показывается.',
    }),
    defineField({
      name: 'slug',
      title: 'Слаг',
      type: 'slug',
      options: {source: 'titleDa', maxLength: 96},
      validation: (r) => r.required(),
    }),
    defineField({
      name: 'blurbDa',
      title: 'Краткое описание (датский)',
      type: 'string',
      description: 'Показывается под названием категории в калькуляторе.',
    }),
    defineField({
      name: 'order',
      title: 'Порядок',
      type: 'number',
      validation: (r) => r.required(),
    }),
  ],
  orderings: [
    {title: 'Порядок', name: 'orderAsc', by: [{field: 'order', direction: 'asc'}]},
  ],
  preview: {
    select: {title: 'titleDa', subtitle: 'slug.current'},
  },
})

export default serviceCategory
