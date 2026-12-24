import Link from "next/link";
import { Head } from "./ui";
import "./promises.css";

const badges: [title: string, text: string, href: string, link: string][] = [
  ["In-house manufacturing", "We make the boxes ourselves, in eight stages.", "/manufacturing/", "See the stages"],
  ["Digital proof before print", "Nothing is printed until you approve the proof.", "/how-it-works/", "See how ordering works"],
  ["Sample before bulk", "Check the board, print and fit before a full run.", "/request-sample/", "Request a sample"],
  ["UK & USA delivery", "We deliver to businesses in both countries.", "/contact/", "Ask about delivery"],
];

/** Four points about how we work. Each one is explained on the page it links to. */
export const Promises = () => <section className="sec"><div className="wrap"><Head eyebrow="How we work" title="What you can expect from us" />
  <ul className="pbadges">{badges.map(([title, text, href, link]) => <li key={title}><h3>{title}</h3><p>{text}</p><Link href={href} prefetch={false}>{link}</Link></li>)}</ul>
</div></section>;
