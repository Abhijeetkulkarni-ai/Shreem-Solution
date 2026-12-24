import { useEffect, useRef, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import "../styles/GlobalNetwork.css";

// Longitude/latitude to map coordinates
const point = (lon: number, lat: number) => [(lon + 180) * 2, (80 - lat) * 2];
const shape = (coords: number[][]) =>
  "M" + coords.map(([lon, lat]) => point(lon, lat).join(" ")).join("L") + "Z";

// Simplified continent outlines
const land = [
  [[-168,66],[-140,70],[-95,72],[-60,60],[-55,48],[-75,38],[-80,26],[-97,27],[-97,18],[-83,9],[-105,20],[-125,40],[-135,58],[-165,55]],
  [[-80,9],[-60,11],[-35,-6],[-40,-22],[-58,-38],[-70,-55],[-75,-45],[-70,-18],[-81,-5]],
  [[-10,36],[-10,44],[-2,48],[8,58],[5,62],[25,71],[60,70],[100,76],[140,73],[180,66],[160,60],[140,55],[130,42],[122,30],[108,20],[105,9],[98,8],[92,22],[80,8],[72,20],[57,25],[60,22],[44,12],[35,30],[27,37],[15,40],[3,43]],
  [[-17,15],[-10,30],[10,37],[32,31],[43,12],[51,12],[40,-5],[35,-25],[20,-35],[12,-17],[8,4],[-8,5]],
  [[114,-22],[130,-12],[142,-11],[153,-26],[147,-39],[130,-32],[115,-34]],
  [[-55,60],[-42,60],[-20,70],[-20,80],[-60,78]],
].map(shape).join("");

const home = point(72.87, 19.08); // Mumbai

const regions = [
  { name: "Asia Pacific", detail: "Strategic sourcing and supply", at: point(103.8, 1.3) },
  { name: "Middle East", detail: "Trade routes and distribution", at: point(55.3, 25.2) },
  { name: "Europe", detail: "International market access", at: point(4.5, 51.9) },
  { name: "Africa", detail: "Emerging trade opportunities", at: point(36.8, -1.3) },
];

export default function GlobalNetwork() {
  const [active, setActive] = useState(regions[0].name);

  const ref = useRef<HTMLElement>(null);
  const [visible, setVisible] = useState(false);

  const next = () => {
    const index = regions.findIndex((region) => region.name === active);
    setActive(regions[(index + 1) % regions.length].name);
  };

  // Start the entrance animation when the section scrolls into view
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.2 }
    );
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  return (
    <section ref={ref} className={visible ? "gn is-visible" : "gn"} id="network" aria-labelledby="network-title">
      <div className="gn-wrap">
        <header className="gn-head">
          <h2 id="network-title">
            One network. <span>Global possibilities.</span>
          </h2>
          <div>
            <p>We connect businesses with the right suppliers, buyers and opportunities across international markets.</p>
            <a href="#contact" className="gn-cta">
              Explore opportunities <ArrowUpRight size={16} />
            </a>
          </div>
        </header>

        <div className="gn-panel">
        <svg className="gn-map" viewBox="300 40 400 172" role="img" aria-label="Trade routes from Mumbai to Asia Pacific, the Middle East, Europe and Africa">
          <defs>
            <pattern id="gn-dots" width="4" height="4" patternUnits="userSpaceOnUse">
              <circle cx="2" cy="2" r="1.1" />
            </pattern>
          </defs>
          <path d={land} fill="url(#gn-dots)" />

          {regions.map(({ name, at: [x, y] }) => (
            <g key={name} className={active === name ? "gn-route is-active" : "gn-route"} onClick={() => setActive(name)}>
              <path pathLength={100} d={`M${home[0]} ${home[1]} Q${(home[0] + x) / 2} ${Math.min(home[1], y) - 35} ${x} ${y}`} />
              <circle className="gn-runner" r="2">
                <animateMotion dur="3s" repeatCount="indefinite" path={`M${home[0]} ${home[1]} Q${(home[0] + x) / 2} ${Math.min(home[1], y) - 35} ${x} ${y}`} />
              </circle>
              <circle cx={x} cy={y} r="3.5" />
              <text x={x} y={y + 13}>{name}</text>
            </g>
          ))}

          <circle className="gn-pulse" cx={home[0]} cy={home[1]} r="5" />
          <circle className="gn-home" cx={home[0]} cy={home[1]} r="5" />
          <text className="gn-home-label" x={home[0] + 8} y={home[1] + 3}>Mumbai</text>
        </svg>

        <ul className="gn-regions">
          {regions.map(({ name, detail }) => (
            <li key={name}>
              <button type="button" aria-pressed={active === name} onClick={() => setActive(name)}>
                <strong>{name}</strong>
                <span>{detail}</span>
                {visible && active === name && <i className="gn-progress" onAnimationEnd={next} />}
              </button>
            </li>
          ))}
        </ul>
        </div>
      </div>
    </section>
  );
}