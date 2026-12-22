import {defineCollection, z} from 'astro:content';
import {glob} from 'astro/loaders';
const works = defineCollection({
  loader: glob({pattern:'**/*.md',base:'./src/content/works'}),
  schema: z.object({
    title:z.string(), date:z.string().regex(/^\d{4}-\d\d(-\d\d)?$/),
    category:z.string(), summary:z.string().optional(), subtitle:z.string().optional(),
    image:z.string().default('/lake.webp'),
    dedication:z.string().optional(), draft:z.boolean().default(true)
  }).refine(data => data.summary || data.subtitle, '请填写摘要 summary 或副标题 subtitle')
    .transform(data => ({...data, summary: data.summary || data.subtitle}))
});
export const collections = {works};
