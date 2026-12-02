import { ImageCollection } from "./image-collection";
import { SignatureGallery } from "./signature-gallery";
import { engineering as engineeringContent } from "@/content/engineering";
import Link from "next/link";
import {
  ArrowUpRight,
  ArrowRight,
  Mail,
  Phone,
  Landmark,
  Zap,
  TrainFront,
  Building2,
  Factory,
  HeartPulse,
  GraduationCap,
  Building,
  ShieldCheck,
  ScanSearch,
  Wrench,
  CircleCheck,
  TrendingUp,
} from "lucide-react";
import { Logo, Mark, Motif } from "./brand";
import { Newsletter } from "./forms";
import { names, socialLinks, type Division } from "@/lib/site";
import { DivisionLink } from "./interactions";
import data from "@/content/brief.json";
import { ConceptualImage, sectorImageStyle } from "./conceptual-image";
import { assetSectorImages, interventionImage } from "@/content/visual-assets";
export function Footer() {
  return (
    <footer className="footer">
      <Motif flow />
      <div className="footer-top">
        <div>
          <Link href="/" aria-label="Dreniak home">
            <Logo />
          </Link>
          <p>
            Engineering the Longevity
            <br />
            of Civilisation.
          </p>
          <span className="eyebrow">UK · EAST AFRICA</span>
        </div>
        <div className="footer-links">
          <span className="eyebrow">ONE COMPANY. TWO DISCIPLINES.</span>
          <DivisionLink division="engineering">
            Engineering <ArrowUpRight size={16} />
          </DivisionLink>
          <DivisionLink division="asset-management">
            Asset Management <ArrowUpRight size={16} />
          </DivisionLink>
          <Link href="/story">
            Our story <ArrowUpRight size={16} />
          </Link>
          <Link href="/partners">
            Partners <ArrowUpRight size={16} />
          </Link>
          <Link href="/careers">Careers <ArrowUpRight size={16} /></Link>
          <Link href="/portal">
            Client portal <ArrowUpRight size={16} />
          </Link>
          {socialLinks.map(({ name, href }) => (
            <a key={name} href={href} target="_blank" rel="noopener noreferrer">
              {name}
              <ArrowUpRight size={16} />
            </a>
          ))}
        </div>
        {process.env.NEXT_PUBLIC_NEWSLETTER_ENABLED !== "false" && <Newsletter />}
      </div>
      <div className="footer-contact">
        <a href="mailto:info@dreniak.com">
          <Mail size={15} /> info@dreniak.com
        </a>
        <a href="tel:+447789063938">
          <Phone size={15} /> +44 7789 063938
        </a>
        <a href="tel:+256704175005">UG +256 704 175 005</a>
        <span>
          UK Office · Building 2, Guildford Business Park,
          <br />
          Guildford, Surrey, GU2 8XG
        </span>
        <span>08:00–18:00 · East Africa Time</span>
      </div>
      <div className="footer-bottom">
        <span>
          © {new Date().getFullYear()} Dreniak Limited. Live the Future.
        </span>
        <Link href="/privacy">Privacy</Link>
        <Link href="/credits">Image credits</Link>
        <a href="#top">Back to top ↑</a>
      </div>
    </footer>
  );
}
export function CTA({
  division = "asset-management",
}: {
  division?: Division;
}) {
  const consultationLink = (
    <Link
      href={
        division === "engineering"
          ? "/engineering/consultation"
          : `/${division}/contact`
      }
      className="cta-link"
    >
      {division === "engineering"
        ? "Book a Consultation"
        : "Start a Conversation About Your Assets"}
      <span>
        <ArrowUpRight />
      </span>
    </Link>
  );
  return (
    <section className={`cta ${division}`}>
      <Motif flow />
      <div>
        <span className="eyebrow">
          SPEAK WITH DRENIAK
        </span>
        <h2>
          {division === "engineering" ? (
            <>
              Let’s build
              <br />
              what comes next.
            </>
          ) : (
            <>
              A better starting point <br />for your assets.
            </>
          )}
        </h2>
      </div>
      {division === "engineering" ? (
        <div className="cta-actions">
          {consultationLink}
          <div className="engineering-contact-links">
            <a href="mailto:info@dreniak.com">Email</a>
            <a href="tel:+256704175005">Phone</a>
            <a
              href="https://wa.me/256704175005"
              target="_blank"
              rel="noopener noreferrer"
            >
              WhatsApp <ArrowUpRight size={15} />
            </a>
          </div>
        </div>
      ) : (
        consultationLink
      )}
    </section>
  );
}
export function Standards({
  division,
  full = false,
}: {
  division: Division;
  full?: boolean;
}) {
  const engineering = division === "engineering";
  return (
    <section className="standards-section">
      <div className="standard-emblem">
        <Mark />
        <span>
          {engineering
            ? "PROFESSIONAL REGISTRATION"
            : "ASSET MANAGEMENT FRAMEWORK"}
        </span>
        <strong className={engineering ? "standard-registration" : undefined}>
          {engineering ? "URSB" : "ISO"}
          {!engineering && <b>55000</b>}
        </strong>
        <div className="emblem-bottom">
          <ShieldCheck size={18} />
          {engineering ? "DRENIAK ENGINEERING" : "LONG-TERM VALUE"}
        </div>
      </div>
      <div>
        <span className="eyebrow">STANDARDS & GOVERNANCE</span>
        <h2>
          {engineering
            ? "Accountable by design."
            : "A framework for durable value."}
        </h2>
        <p>
          {engineering
            ? "Our team includes engineers registered with the Engineers Registration Board of Uganda (ERB). This recognition applies to individual engineers, while Dreniak Engineering is registered with URSB and the Uganda Revenue Authority and holds a valid trading license."
            : "ISO 55000 provides the asset management framework at the centre of our approach: connecting organisational objectives with the value created by assets throughout their lives."}
        </p>
        {engineering && (
          <ul className="engineering-registrations">
            {engineeringContent.registrations.slice(1).map((registration) => (
              <li key={registration}>{registration}</li>
            ))}
          </ul>
        )}
        {!engineering && (
          <>
            <div className="secondary-standards">
              {["19650", "31000", "14001", "45001", "50001"].map((s) => (
                <span key={s}>ISO {s}</span>
              ))}
            </div>
          </>
        )}
        {!full && (
          <Link className="text-link" href={`/${division}/standards`}>
            Explore our approach to governance <ArrowUpRight size={17} />
          </Link>
        )}
      </div>
    </section>
  );
}
const sectorIcons = [
  Landmark,
  Zap,
  TrainFront,
  Building2,
  Building,
  Factory,
  HeartPulse,
  GraduationCap,
];
export async function Sectors({
  preview = false,
  imagery = false,
}: {
  preview?: boolean;
  imagery?: boolean;
}) {
  // Sector placement is explicit: upload order cannot establish subject or reuse rights.
  if (imagery) {
    return <SignatureGallery accentColor="var(--am-tag, #3e5c73)" items={data.sectors.map((sector, index) => ({
      id: assetSectorImages[index].id,
      anchorId: sector.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""),
      label: sector.name,
      visual: assetSectorImages[index].id,
      imageSrc: assetSectorImages[index].imageSrc,
      imageAlt: assetSectorImages[index].alt,
      imageCredit: assetSectorImages[index].imageCredit,
      imageNote: assetSectorImages[index].imageNote,
      rightsPending: assetSectorImages[index].rightsPending,
      icon: (() => { const Icon = sectorIcons[index]; return <Icon size={20} strokeWidth={1.5} aria-hidden="true" />; })(),
    }))} />;
  }
  return (
    <>
      <ImageCollection label="Infrastructure sectors" items={data.sectors.slice(0, 4).map((s) => ({ label: s.name }))}
        className={`sector-featured ${imagery ? "sector-photo-featured" : ""}`}
      >
        {data.sectors.slice(0, 4).map((s, i) => {
          const Icon = sectorIcons[i];
          return (
            <article key={s.name} style={sectorImageStyle(assetSectorImages[i])}>
              {imagery && <ConceptualImage asset={assetSectorImages[i]} />}
              <div className="sector-top">
                <Icon size={32} strokeWidth={1.5} aria-hidden="true" />
              </div>
              <h3>{s.name}</h3>
              <p>{s.description}</p>
              <Link
                href={`/asset-management/contact?sector=${encodeURIComponent(s.name)}`}
                className="text-link"
              >
                Start a conversation <ArrowUpRight size={16} />
              </Link>
            </article>
          );
        })}
      </ImageCollection>
      {!preview && (
        <>
          <div className="section-heading compact">
            <span className="eyebrow">ORGANISATIONS & ESTATES</span>
            <h2>Value across every portfolio.</h2>
          </div>
          <ImageCollection label="Organisations and estates" items={data.sectors.slice(4).map((s) => ({ label: s.name }))}
            className={`sector-secondary ${imagery ? "sector-photo-grid" : ""}`}
          >
            {data.sectors.slice(4).map((s, i) => {
              const Icon = sectorIcons[i + 4];
              return (
                <article key={s.name} style={sectorImageStyle(assetSectorImages[i + 4])}>
                  {imagery && <ConceptualImage asset={assetSectorImages[i + 4]} />}
                  <Icon size={26} strokeWidth={1.5} aria-hidden="true" />
                  <div>
                    <h3>{s.name}</h3>
                    <p>{s.description}</p>
                  </div>
                </article>
              );
            })}
          </ImageCollection>
        </>
      )}
    </>
  );
}
export function Breadcrumb({
  division,
  label,
}: {
  division: Division;
  label?: string;
}) {
  return (
    <div className="breadcrumb">
      <Link href="/#divisions">Dreniak</Link>
      <span>/</span>
      <Link href={`/${division}`}>{names[division]}</Link>
      {label && (
        <>
          <span>/</span>
          <span>{label}</span>
        </>
      )}
    </div>
  );
}
export function PageIntro({
  eyebrow,
  title,
  description,
}: {
  eyebrow: string;
  title: React.ReactNode;
  description?: string;
}) {
  return (
    <div className="page-intro">
      <span className="eyebrow">{eyebrow}</span>
      <h1>{title}</h1>
      {description && <p>{description}</p>}
    </div>
  );
}
const projectStageIcons = [ScanSearch, Wrench, CircleCheck, TrendingUp];

export function ProjectApproach({
  engineering = false,
}: {
  engineering?: boolean;
}) {
  return (
    <div
      className={`projects-ready ${engineering ? "project-visual-depth" : ""}`}
    >
      <div className="project-placeholder">
        {engineering && (
          <ConceptualImage
            asset={interventionImage}
            variant="project"
            caption="Conceptual infrastructure intervention"
          />
        )}
        <Mark stroke flow />
        <span className="eyebrow">OUR PROJECT APPROACH</span>
        <h2>
          The thinking <br /> behind the work <br /> and its lifetime impact.
        </h2>
        <p>
          We connect the immediate infrastructure challenge with the decisions
          that shape its lifetime performance and economic value.
        </p>
      </div>
      <div className="case-framework">
        {["Problem", "Intervention", "Result", "Long-term Value"].map(
          (s, i) => {
            const Icon = projectStageIcons[i];
            return (
              <div key={s}>
                {engineering ? (
                  <Icon
                    className="project-stage-icon"
                    size={28}
                    strokeWidth={1.5}
                    aria-hidden="true"
                  />
                ) : (
                  <span>0{i + 1}</span>
                )}
                <h3>{s}</h3>
                <ArrowRight size={20} />
              </div>
            );
          },
        )}
        <p className="fine-print">
          We consider the problem, the intervention it calls for and the result, then look at the value the infrastructure creates over time.
        </p>
      </div>
    </div>
  );
}
