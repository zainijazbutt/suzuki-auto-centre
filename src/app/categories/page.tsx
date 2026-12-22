import Link from "next/link";
import Directory from "./directory";
export const metadata = { title: "Parts categories" };
export default function Categories() {
  return (
    <main>
      <section className="intro">
        <div className="wrap">
          <div className="crumb">
            <Link href="/">Home</Link> / Categories
          </div>
          <h1>
            Shop by <em>category</em>
          </h1>
          <p>Choose a part to explore options for your vehicle.</p>
        </div>
      </section>
      <Directory />
    </main>
  );
}
