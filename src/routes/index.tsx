import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Pencil } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAdmin } from "@/components/AdminAccess";
import { ProjectEditor } from "@/components/ProjectEditor";
import { ProjectGallery,ProjectStatus,type ResolvedProject } from "@/components/ProjectPresentation";
import { builtinDefaults } from "@/lib/projects/defaults";
import { projectState,contentSchema } from "@/lib/blog/schema";
import { TextContent } from "@/components/blog/ArticleView";
import frigiereLogo from "@/assets/frigiere.png.asset.json";
import mondeLogo from "@/assets/monde.png.asset.json";
import vacancesLogo from "@/assets/vacances-logo.png.asset.json";
import sourichatLogo from "@/assets/sourichat.png.asset.json";
import airportsLogo from "@/assets/airports.png.asset.json";
import frigePp from "@/assets/frige-pp.png.asset.json";
import { MondeGallery } from "@/components/MondeGallery";
import { VacancesGallery } from "@/components/VacancesGallery";
import { SourichatGallery } from "@/components/SourichatGallery";
import { AirportsGallery } from "@/components/AirportsGallery";
import { PlayButton } from "@/components/PlayButton";
import { ProjectConditions } from "@/components/ProjectConditions";
import { CommentsSection } from "@/components/CommentsSection";
import { CustomProjects,useProjects,projectPreviews,projectsOptions } from "@/components/CustomProjects";
import { PromptShowcase } from "@/components/PromptShowcase";
import { LangSwitch } from "@/components/LangSwitch";
import { LangProvider, useLang, type fr as FrDict } from "@/lib/i18n";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Frigiere.games — Mes projets de jeux et sites web" },
      {
        name: "description",
        content:
          "Frigiere.games rassemble mes projets : Monde des Géographes, Sourichat.map et Company Airports. Découvrez-les et jouez.",
      },
      { property: "og:title", content: "Frigiere.games — Mes projets" },
      {
        property: "og:description",
        content:
          "Monde des Géographes, Sourichat.map et Company Airports : trois projets à découvrir sur Frigiere.games.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  loader:({context})=>context.queryClient.ensureQueryData(projectsOptions),
  component: IndexPage,
});

type T = (key: keyof typeof FrDict) => string;

type Project = {
  id: string;
  name: string;
  logo: string;
  beta?: boolean;
  alpha?: boolean;
  link: string;
  platforms: (t: T) => string;
  langs: ("fr" | "en")[];
  players?: number;
  description: (t: T) => React.ReactNode;
};

const projects: Project[] = [
  {
    id: "monde",
    name: "Monde des Géographes",
    logo: mondeLogo.url,
    link: "https://mondedesgeographes.lovable.app/",
    platforms: (t) => t("platformsMonde"),
    langs: ["fr", "en"],
    description: (t) => (
      <>
        <p>{t("mondeD1")}</p>
        <p>
          {t("mondeD2a")} <strong>{t("mondeD2b")}</strong>
        </p>
        <p>{t("mondeD3")}</p>
      </>
    ),
  },
  {
    id: "vacances",
    name: "A Quand les Prochaines Vacances ?",
    logo: vacancesLogo.url,
    link: "https://aquandlesprochainesvacances.lovable.app/",
    platforms: (t) => t("platformsVacances"),
    langs: ["fr"],
    description: (t) => (
      <>
        <p>{t("vacancesD1")}</p>
        <p>{t("vacancesD2")}</p>
      </>
    ),
  },
  {
    id: "sourichat",
    name: "Sourichat.map",
    logo: sourichatLogo.url,
    beta: true,
    link: "http://sourichatmap.lovable.app/",
    platforms: (t) => t("platformsSouri"),
    langs: ["fr", "en"],
    players: 2,
    description: (t) => (
      <>
        <p>
          {t("souriD1a")}{" "}
          <a
            href="https://www.youtube.com/@FuzeIII"
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold text-accent underline underline-offset-4 hover:text-accent/80"
          >
            Fuze
          </a>{" "}
          {t("souriD1b")}{" "}
          <a
            href="https://www.youtube.com/@Aywen"
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold text-accent underline underline-offset-4 hover:text-accent/80"
          >
            Aywen
          </a>
          {t("souriD1c")}
        </p>
        <ul className="list-disc space-y-2 pl-5">
          <li>{t("souriLi1")}</li>
          <li>{t("souriLi2")}</li>
        </ul>
      </>
    ),
  },
  {
    id: "airports",
    name: "Company Airports",
    logo: airportsLogo.url,
    link: "https://companyairports.lovable.app/",
    platforms: (t) => t("platformsAir"),
    langs: ["fr"],
    description: (t) => (
      <>
        <p>{t("airD1")}</p>
      </>
    ),
  },
];

function IndexPage() {
  return <Index />;
}

function Index() {
  const [open, setOpen] = useState<string | null>(null);
  const { t,lang } = useLang();
  const {admin}=useAdmin();const q=useProjects();const [editing,setEditing]=useState<ResolvedProject|null>(null);

  return (
    <>

      <section className="mx-auto max-w-3xl px-6 pb-24">
        <h1 className="sr-only">
          {t("projectsTitle")}
        </h1>
        <div className="space-y-5">
          {projects.map((p) => {
            const isOpen = open === p.id;const override=q.rows.find(r=>r.builtin_id===p.id);const effective=override||builtinDefaults[p.id];if(!effective)return null;const state=projectState(effective,q.now);const title=override?.title||p.name;const defaults=builtinDefaults[p.id];const originalSlides=!override||!!defaults&&override.slides.length===defaults.slides.length&&override.slides.every((s,i)=>{const d=defaults.slides[i];return d&&s.src===d.src&&s.text===d.text&&s.text_en===d.text_en&&s.color===d.color&&s.font===d.font;});const originalDescription=!override||!!defaults&&JSON.stringify(contentSchema.parse(override.description))===JSON.stringify(contentSchema.parse(defaults.description));
            return (
              <article
                key={p.id}
                className="overflow-hidden rounded-2xl border border-border bg-card/70 shadow-elevated backdrop-blur"
              >
                <Button
                  variant="ghost"
                  type="button"
                  onClick={() => setOpen(isOpen ? null : p.id)}
                  aria-expanded={isOpen}
                  className="flex h-auto w-full items-center justify-start gap-4 px-5 py-4 text-left whitespace-normal transition-colors hover:bg-accent/10"
                >
                  <img
                    src={override?.logo_url||p.logo}
                    alt={`Logo ${p.name}`}
                    className="h-14 w-14 shrink-0 object-contain"
                  />
                  <span className="flex flex-1 flex-wrap items-center gap-3">
                    <span className="text-lg font-bold text-card-foreground sm:text-xl">
                      {title}
                    </span>
                    {p.beta ? (
                      <span className="badge-beta">BETA</span>
                    ) : p.alpha ? (
                      <span className="badge-alpha">ALPHA</span>
                    ) : null}
                  </span>
                  <span
                    className={`text-accent transition-transform duration-300 ${isOpen ? "rotate-180" : ""}`}
                    aria-hidden="true"
                  >
                    ▼
                  </span>
                </Button>

                <div
                  className={`grid transition-all duration-300 ${isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}
                >
                  <div className="overflow-hidden">
                    <div className="space-y-4 border-t border-border px-5 py-5 text-sm leading-relaxed text-muted-foreground sm:text-base">
                      {state!=='live'&&<ProjectStatus project={effective} now={q.now}/>}
                      {state==='live'&&(originalSlides?(p.id==='monde'?<MondeGallery/>:p.id==='vacances'?<VacancesGallery/>:p.id==='sourichat'?<SourichatGallery/>:<AirportsGallery/>):<ProjectGallery slides={effective.slides} urls={override?.slide_urls}/>)}
                      {originalDescription?p.description(t):<div className="article-text"><TextContent node={effective.description}/></div>}
                      <ProjectConditions
                        platforms={override?override.platforms.map(v=>v==='pc'?'PC':lang==='fr'?'Téléphone':'Phone').join(' / '):p.platforms(t)}
                        langs={override?.langs||p.langs}
                        players={p.players}
                      />
                      {state==='live'?<PlayButton
                        projectId={p.id}
                        link={override?.link||p.link}
                        name={title}
                        label={(override?.button||effective.button)==="access"?t("access"):undefined}
                        variant={override?.button||effective.button}
                      />:<Button disabled className="w-full h-auto whitespace-normal">{state==='scheduled'&&effective.publish_at?new Date(effective.publish_at).toLocaleString(lang==='fr'?'fr-FR':'en-GB'):lang==='fr'?'En maintenance':'Under maintenance'}</Button>}
                      {admin&&<Button onClick={()=>setEditing(override||{...effective})}><Pencil/>EDIT</Button>}
                      <CommentsSection projectId={p.id} />
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
          <CustomProjects />
        </div>
      </section>

      <section className="mx-auto max-w-3xl px-6 pb-24">
        <article className="rounded-2xl border border-border bg-card/70 px-6 py-8 shadow-elevated backdrop-blur sm:px-8">
          <h2 className="text-title-3d text-center text-3xl font-black uppercase tracking-tight sm:text-4xl">
            {t("aboutTitle")}
          </h2>

          <div className="mt-8 flex flex-col items-center justify-center gap-5 sm:flex-row">
            <img
              src={frigePp.url}
              alt="Frige"
              className="h-28 w-28 rounded-full border-4 border-accent object-cover shadow-elevated sm:h-36 sm:w-36"
            />
            <span className="text-4xl font-black tracking-tight text-foreground sm:text-5xl">
              Frige
            </span>
          </div>

          <div className="mt-6 space-y-4 text-sm leading-relaxed text-muted-foreground sm:text-base">
            <p>
              {t("aboutP1a")} <strong className="font-bold text-accent">FRIGIERE.GAMES</strong>{" "}
              {t("aboutP1b")}
            </p>
            <p>{t("aboutP2")}</p>
          </div>

          <h3 className="mt-10 text-center text-lg font-bold uppercase tracking-[0.18em] text-accent drop-shadow-[0_1px_2px_rgba(0,0,0,0.5)] sm:text-xl">
            {t("noteTitle")}
          </h3>
          <p className="mt-5 text-sm leading-relaxed text-muted-foreground sm:text-base">
            {t("noteBody")}
          </p>

          <p className="mt-8 text-right text-xs font-semibold uppercase tracking-[0.2em] text-accent/80 sm:text-sm">
            {t("date")}
          </p>
        </article>
      </section>

      {admin&&editing&&<ProjectEditor project={editing} previews={projectPreviews(editing)} onClose={()=>setEditing(null)} onSaved={()=>q.refetch()}/>}
      <PromptShowcase />
    </>
  );
}
