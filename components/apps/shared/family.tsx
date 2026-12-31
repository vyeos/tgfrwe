import { apps, others, page, repo, type AppId } from "./apps";

/** The other three apps, and who makes them. */
export function Family({ app }: { app: AppId }) {
  return (
    <footer className="family">
      <ul>
        {others(app).map((o) => (
          <li key={o.id}>
            <a href={page(o.id)}>
              <img src={`/projects/family/${o.id}.webp`} alt="" width={44} height={44} loading="lazy" />
              <span>
                {o.name}
                <small>{o.what}</small>
              </span>
            </a>
          </li>
        ))}
      </ul>
      <p>
        {apps[app].name} is made by <a href="/">Rudra Patel</a>. <a href="/projects">More projects</a>, <a href={repo(app)}>code</a>, <a href={`${repo(app)}/issues`}>problems and ideas</a>,{" "}
        <a href="https://youtube.com/@vyeos">videos</a>.
      </p>
    </footer>
  );
}
