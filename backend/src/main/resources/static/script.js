
const h = React.createElement;

const treks = [
  {
    name: "Triund Trek",
    location: "Dharamshala",
    level: "Easy",
    image: "https://images.unsplash.com/photo-1551632811-561732d1e306?w=800"
  },
  {
    name: "Kareri Lake Trek",
    location: "Kangra",
    level: "Moderate",
    image: "https://images.unsplash.com/photo-1472396961693-142e6e269027?w=800"
  },
  {
    name: "Indrahar Pass",
    location: "Dhauladhar",
    level: "Difficult",
    image: "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=800"
  }
];

function App() {
  const [search, setSearch] = React.useState("");

  const filtered = treks.filter(t =>
    t.name.toLowerCase().includes(search.toLowerCase())
  );

  return h("div", null,

    h("nav", null,
      h("div", { className: "logo" },
        "🏔 Himalayan Trekkers"
      ),
      h("div", null,
        h("a", { href: "#home" }, "Home"),
        h("a", { href: "#treks" }, "Treks"),
        h("a", { href: "#about" }, "About")
      )
    ),

    h("header", { className: "hero", id: "home" },
      h("h1", null, "Explore the Himalayas"),
      h("p", null, "Discover beautiful mountain trails."),
      h("a", { href: "#treks" },
        h("button", null, "Explore Treks")
      )
    ),

    h("section", { id: "treks" },
      h("h2", null, "Popular Treks"),

      h("input", {
        type: "text",
        placeholder: "Search trek...",
        value: search,
        onChange: e => setSearch(e.target.value)
      }),

      h("div", { className: "cards" },
        filtered.map(t =>
          h("article", {
            className: "card",
            key: t.name
          },
            h("img", {
              src: t.image,
              alt: t.name
            }),
            h("h3", null, t.name),
            h("p", null, "Location: " + t.location),
            h("p", null, "Level: " + t.level)
          )
        )
      ),

      filtered.length === 0 &&
        h("p", null, "No trek found.")
    ),

    h("section", { id: "about" },
      h("h2", null, "About Us"),
      h("p", null,
        "Discover trekking destinations in Himachal Pradesh."
      )
    ),

    h("footer", null,
      "© 2026 Himalayan Trekkers Guide"
    )
  );
}

ReactDOM.createRoot(
  document.getElementById("root")
).render(h(App));
