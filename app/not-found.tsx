import c from "../lib/content.json";
import { Actions } from "./ui";
export default function Missing() {
  return (
    <div className="wrap block">
      <span className="label">404</span>
      <h1>{c.support[1].slice(2)}</h1>
      <p>{c.support[2]}</p>
      <Actions line={c.support[3]} />
    </div>
  );
}
