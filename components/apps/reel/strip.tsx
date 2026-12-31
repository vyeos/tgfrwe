/** Eight frames of the page's own film, a fifth of a second apart, with their real times. */
const START = 1110;

export function Strip() {
  return (
    <ol className="strip" aria-label="Eight frames of a camel walking, a fifth of a second apart">
      {Array.from({ length: 8 }, (_, i) => {
        const f = START + i * 6;
        return (
          <li key={i}>
            <img src={`/projects/reel/film/step-${i}.webp`} width={800} height={450} alt="" loading="lazy" />
            <span>
              0:{Math.floor(f / 30)}:{String(f % 30).padStart(2, "0")}
            </span>
          </li>
        );
      })}
    </ol>
  );
}
