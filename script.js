
const h = React.createElement;

const API = "https://himtrekersguide.onrender.com/api";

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
  const [name, setName] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [message, setMessage] = React.useState("");
  const [loggedInUser, setLoggedInUser] = React.useState(null);

  const [selectedTrek, setSelectedTrek] = React.useState("Triund Trek");
  const [bookingDate, setBookingDate] = React.useState("");
  const [people, setPeople] = React.useState("1");
  const [bookingMessage, setBookingMessage] = React.useState("");

  const filtered = treks.filter(t =>
    t.name.toLowerCase().includes(search.toLowerCase())
  );

  async function handleRegister(e) {
    e.preventDefault();
    setMessage("Registering...");

    try {
      const response = await fetch(API + "/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password })
      });

      const data = await response.json();

      if (!response.ok) {
        setMessage(data.message || "Registration failed.");
        return;
      }

      setMessage("Registration successful! Please login.");
      setName("");
      setEmail("");
      setPassword("");

    } catch (error) {
      setMessage("Server connection failed.");
    }
  }

  async function handleLogin(e) {
    e.preventDefault();

    const form = e.currentTarget;
    const loginEmail = form.elements.email.value;
    const loginPassword = form.elements.password.value;

    setMessage("Logging in...");

    try {
      const response = await fetch(API + "/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: loginEmail,
          password: loginPassword
        })
      });

      const data = await response.json();

      if (!response.ok) {
        setMessage(data.message || "Login failed.");
        return;
      }

      setLoggedInUser({
        name: data.name || "Trekker",
        email: data.email || loginEmail
      });

      setMessage("Login successful!");

      setTimeout(() => {
        document.getElementById("dashboard")?.scrollIntoView({
          behavior: "smooth"
        });
      }, 100);

    } catch (error) {
      setMessage("Server connection failed.");
    }
  }

  function handleLogout() {
    setLoggedInUser(null);
    setBookingMessage("");
    setMessage("You have logged out.");
    window.location.hash = "home";
  }

  async function handleBooking(e) {
    e.preventDefault();

    if (!loggedInUser) {
      setBookingMessage("Please login first.");
      return;
    }

    setBookingMessage("Submitting booking request...");

    try {
      const response = await fetch(API + "/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: loggedInUser.name,
          email: loggedInUser.email,
          trekName: selectedTrek,
          bookingDate: bookingDate,
          people: Number(people)
        })
      });

      const data = await response.json();

      if (!response.ok) {
        setBookingMessage(data.message || "Booking failed.");
        return;
      }

      setBookingMessage(
        data.message || "Booking request submitted! Status: Pending"
      );

      setBookingDate("");
      setPeople("1");

    } catch (error) {
      setBookingMessage("Server connection failed.");
    }
  }

  return h("div", null,

    h("nav", null,
      h("div", { className: "logo" }, "🏔 Himalayan Trekkers"),
      h("div", null,
        h("a", { href: "#home" }, "Home"),
        h("a", { href: "#treks" }, "Treks"),
        h("a", { href: "#register" }, "Register"),
        h("a", { href: "#login" }, "Login"),
        loggedInUser && h("a", { href: "#dashboard" }, "Dashboard"),
        h("a", { href: "#about" }, "About")
      )
    ),

    h("header", { className: "hero", id: "home" },
      h("h1", null, "Explore the Himalayas"),
      h("p", null, "Discover beautiful mountain trails."),
      h("a", { href: "#treks" },
        h("button", { type: "button" }, "Explore Treks")
      )
    ),

    h("section", { id: "treks" },
      h("h2", null, "Popular Treks"),

      h("input", {
        placeholder: "Search trek...",
        value: search,
        onChange: e => setSearch(e.target.value)
      }),

      h("div", { className: "cards" },
        filtered.map(t =>
          h("article", { className: "card", key: t.name },
            h("img", { src: t.image, alt: t.name }),
            h("h3", null, t.name),
            h("p", null, "Location: " + t.location),
            h("p", null, "Level: " + t.level),

            loggedInUser && h("button", {
              type: "button",
              onClick: () => {
                setSelectedTrek(t.name);
                document.getElementById("booking")?.scrollIntoView({
                  behavior: "smooth"
                });
              }
            }, "Book This Trek")
          )
        )
      ),

      filtered.length === 0 && h("p", null, "No trek found.")
    ),

    !loggedInUser && h("section", { id: "register" },
      h("h2", null, "Create Your Account"),

      h("form", { onSubmit: handleRegister },
        h("input", {
          type: "text",
          placeholder: "Enter your name",
          value: name,
          required: true,
          onChange: e => setName(e.target.value)
        }),

        h("input", {
          type: "email",
          placeholder: "Enter your email",
          value: email,
          required: true,
          onChange: e => setEmail(e.target.value)
        }),

        h("input", {
          type: "password",
          placeholder: "Create password (minimum 8 characters)",
          minLength: 8,
          value: password,
          required: true,
          onChange: e => setPassword(e.target.value)
        }),

        h("button", { type: "submit" }, "Register Now")
      ),

      h("p", { role: "status" }, message)
    ),

    !loggedInUser && h("section", { id: "login" },
      h("h2", null, "Login"),

      h("form", { onSubmit: handleLogin },
        h("input", {
          type: "email",
          name: "email",
          placeholder: "Enter your email",
          required: true
        }),

        h("input", {
          type: "password",
          name: "password",
          placeholder: "Enter your password",
          required: true
        }),

        h("button", { type: "submit" }, "Login")
      ),

      h("p", { role: "status" }, message)
    ),

    loggedInUser && h("section", {
      id: "dashboard",
      className: "dashboard"
    },
      h("h2", null, "Welcome to Your Dashboard!"),
      h("h3", null, "Hello, " + loggedInUser.name),
      h("p", null, "Email: " + loggedInUser.email),
      h("p", null, "You are successfully logged in."),

      h("button", {
        type: "button",
        onClick: () => {
          document.getElementById("booking")?.scrollIntoView({
            behavior: "smooth"
          });
        }
      }, "Book Your Trek"),

      h("button", {
        type: "button",
        onClick: handleLogout
      }, "Logout")
    ),

    loggedInUser && h("section", {
      id: "booking",
      className: "form-section"
    },
      h("h2", null, "Book Your Trek"),

      h("form", { onSubmit: handleBooking },

        h("label", null, "Select Trek"),

        h("select", {
          value: selectedTrek,
          onChange: e => setSelectedTrek(e.target.value)
        },
          treks.map(t =>
            h("option", { key: t.name, value: t.name }, t.name)
          )
        ),

        h("label", null, "Booking Date"),

        h("input", {
          type: "date",
          value: bookingDate,
          min: new Date().toISOString().split("T")[0],
          required: true,
          onChange: e => setBookingDate(e.target.value)
        }),

        h("label", null, "Number of People"),

        h("input", {
          type: "number",
          min: "1",
          max: "10",
          value: people,
          required: true,
          onChange: e => setPeople(e.target.value)
        }),

        h("button", { type: "submit" }, "Submit Booking")
      ),

      h("p", { role: "status" }, bookingMessage)
    ),

    h("section", { id: "about" },
      h("h2", null, "About Us"),
      h("p", null, "Discover trekking destinations in Himachal Pradesh.")
    ),

    h("footer", null, "© 2027 Himalayan Trekkers Guide")
  );
}

ReactDOM.createRoot(
  document.getElementById("root")
).render(h(App));
