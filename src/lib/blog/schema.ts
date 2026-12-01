import { z } from 'zod';
export const projectNames: Record<string,string> = {monde:'Monde des Géographes',vacances:'A Quand les Prochaines Vacances ?',sourichat:'Sourichat.map',airports:'Company Airports'};
export const projectId = z.string().refine(v => ['monde','vacances','sourichat','airports'].includes(v) || z.string().uuid().safeParse(v).success);
export const colorSchema = z.string().regex(/^#[0-9a-fA-F]{6}$/);
export const media = z.string().max(2048).refine(v => v === '' || v.startsWith('blog-media/') || /^https:\/\//.test(v) || v.startsWith('/__l5e/assets-v1/'));
export type TextNode = {type:string;text?:string|undefined;attrs?:Record<string,string|number|undefined>|undefined;marks?:{type:string;attrs?:Record<string,string|undefined>|undefined}[]|undefined;content?:TextNode[]|undefined};
export function textLength(n: TextNode):number { return (n.text?.length || 0) + (n.content || []).reduce((a,c)=>a+textLength(c),0); }
const node: z.ZodType<TextNode> = z.lazy(()=>z.object({type:z.enum(['doc','paragraph','text','heading','bulletList','orderedList','listItem','hardBreak','blockquote','horizontalRule']),text:z.string().optional(),attrs:z.object({textAlign:z.enum(['left','center','right','justify']).optional(),level:z.number().min(1).max(6).optional()}).optional(),marks:z.array(z.object({type:z.enum(['bold','italic','strike','underline','textStyle','highlight']),attrs:z.object({color:colorSchema.optional(),backgroundColor:colorSchema.optional(),fontSize:z.string().regex(/^(12|14|16|18|20|24|28|32)px$/).optional()}).optional()})).optional(),content:z.array(node).optional()}));
export const contentSchema = z.preprocess(value=>JSON.parse(JSON.stringify(value,(_key,v)=>v===null?undefined:v)),node).refine(n=>textLength(n)<=10000,'10 000 caractères maximum');
export const collaboratorSchema = z.object({id:z.string().uuid().optional(),name:z.string().trim().min(1).max(80),avatar:media,label:z.enum(['gerant','moderateur'])});
export const categoryNames = {changelog:'Changelog par mois','sneak-peek':'Sneak Peek',other:'Autres'};
export const categoryId = z.enum(['changelog','sneak-peek','other']);
export const articleSchema = z.object({id:z.string().uuid().optional(),title:z.string().trim().min(1).max(200),banner:media,banner_type:z.enum(['photo','video']).default('photo'),categories:z.array(categoryId).max(3).default([]),content:contentSchema,images:z.array(media).max(10),collaborators:z.array(collaboratorSchema).max(30),projects:z.array(projectId).max(100),publish_at:z.string().datetime(),publish_now:z.boolean().optional()});
export function publicationTime(immediate:boolean|undefined,requested:string,databaseNow:string):string {return immediate?databaseNow:requested;}
export function articlePublicationFields(input:{id?:string|undefined;publish_now?:boolean|undefined;publish_at:string},databaseNow:string):{publish_at?:string} {
 return input.id ? {} : {publish_at:publicationTime(input.publish_now,input.publish_at,databaseNow)};
}
export type Article = z.infer<typeof articleSchema> & {id:string;created_at?:string};
export type Collaborator = z.infer<typeof collaboratorSchema> & {id:string};
export type Tag = {project_id:string;color_start:string;color_end:string;gradient:boolean};
export const tagSchema = z.object({project_id:projectId,color_start:colorSchema,color_end:colorSchema,gradient:z.boolean()});
export function matchesArticle(a:{projects:string[];categories?:string[]},games:string[],category:string){return (!games.length||games.some(id=>a.projects.includes(id)))&&(!category||(a.categories||[]).includes(category));}
export function indentText(value:string,start:number,end:number){return {value:value.slice(0,start)+'    '+value.slice(end),position:start+4};}
export const slideSchema=z.object({src:media,text:z.string().max(1000).default(''),text_en:z.string().max(1000).optional(),color:colorSchema.default('#1675a9'),font:z.enum(['classic','ice','display']).default('display')});
export const projectSchema=z.object({id:z.string().uuid().optional(),builtin_id:z.enum(['monde','vacances','sourichat','airports']).nullable().default(null),title:z.string().trim().min(1).max(120),link:z.string().url().max(500).refine(v=>v.startsWith('https://')),logo:media.default(''),images:z.array(media).max(10).default([]),slides:z.array(slideSchema).max(10).default([]),description:contentSchema,platforms:z.array(z.enum(['pc','mobile'])).max(2),langs:z.array(z.enum(['fr','en'])).max(2),button:z.enum(['play','access']),exe:z.boolean(),publish_at:z.string().datetime().nullable().default(null),poster:media.default(''),maintenance:z.boolean().default(false),maintenance_image:media.default(''),maintenance_until:z.string().datetime().nullable().default(null),players_required:z.number().int().min(1).max(100).nullable().default(null)}).superRefine((v,ctx)=>{if(v.publish_at&&!v.poster)ctx.addIssue({code:'custom',path:['poster'],message:'Affiche requise'});if(v.maintenance&&(!v.maintenance_image||!v.maintenance_until))ctx.addIssue({code:'custom',path:['maintenance'],message:'Image et date requises'});});
export type ProjectData=z.infer<typeof projectSchema>;
export type ProjectSlide=z.infer<typeof slideSchema>;
export function projectState(p:{publish_at?:string|null;maintenance?:boolean;maintenance_until?:string|null},now:string){if(p.maintenance)return 'maintenance';return p.publish_at&&Date.parse(p.publish_at)>Date.parse(now)?'scheduled':'live';}
