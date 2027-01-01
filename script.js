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
  const [message, setMessage] = React.useState("");
  const [loggedInUser, setLoggedInUser] = React.useState(null);

  const [selectedTrek, setSelectedTrek] =
    React.useState("Triund Trek");

  const [bookingDate, setBookingDate] = React.useState("");
  const [people, setPeople] = React.useState(1);
  const [bookingMessage, setBookingMessage] = React.useState("");

  const [adminBookings, setAdminBookings] = React.useState([]);
  const [adminMessage, setAdminMessage] = React.useState("");
  const [showAdmin, setShowAdmin] = React.useState(false);

  const [adminTab, setAdminTab] = React.useState("overview");
  const [bookingSearch, setBookingSearch] = React.useState("");
  const [userSearch, setUserSearch] = React.useState("");

  const isAdmin = loggedInUser?.role === "ADMIN";

  const filtered = treks.filter(t =>
    t.name.toLowerCase().includes(search.toLowerCase())
  );

  const pendingBookings = adminBookings.filter(b =>
    String(b.status).toLowerCase() === "pending"
  );

  const confirmedBookings = adminBookings.filter(b =>
    String(b.status).toLowerCase() === "confirmed"
  );

  // REGISTER

  async function handleRegister(e) {
    e.preventDefault();

    const form = e.currentTarget;
    setMessage("Registering...");

    try {
      const response = await fetch(API + "/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          name: form.elements.name.value,
          email: form.elements.email.value,
          password: form.elements.password.value
        })
      });

      const data = await response.json();

      if (response.ok) {
        setMessage("Registration successful! Now login.");
        form.reset();
      } else {
        setMessage(data.message || "Registration failed.");
      }
    } catch (error) {
      setMessage("Server connection failed.");
    }
  }

  // LOGIN

  async function handleLogin(e) {
    e.preventDefault();

    const form = e.currentTarget;
    setMessage("Logging in...");

    try {
      const response = await fetch(API + "/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          email: form.elements.email.value,
          password: form.elements.password.value
        })
      });

      const data = await response.json();

      if (response.ok) {
        setLoggedInUser(data);
        setMessage("Login successful!");
        setBookingMessage("");
        setShowAdmin(false);
        setAdminBookings([]);
        setAdminMessage("");
        setAdminTab("overview");
        form.reset();

        setTimeout(() => {
          document.getElementById("dashboard")
            ?.scrollIntoView({ behavior: "smooth" });
        }, 100);
      } else {
        setMessage(data.message || "Invalid email or password.");
      }
    } catch (error) {
      setMessage("Server connection failed.");
    }
  }

  // LOGOUT

  function handleLogout() {
    setLoggedInUser(null);
    setBookingMessage("");
    setAdminBookings([]);
    setAdminMessage("");
    setShowAdmin(false);
    setAdminTab("overview");
    setMessage("You have logged out.");
    window.location.hash = "home";
  }

  // ADMIN DASHBOARD

  async function openAdmin() {
    if (!isAdmin) return;

    setShowAdmin(true);
    setAdminBookings([]);
    setAdminMessage("Loading bookings...");

    setTimeout(() => {
      document.getElementById("admin")
        ?.scrollIntoView({ behavior: "smooth" });
    }, 100);

    try {
      const response = await fetch(API + "/admin/bookings", {
        method: "GET",
        headers: {
          "Authorization": "Bearer " + loggedInUser.token
        }
      });

      if (!response.ok) {
        setAdminMessage("Unable to load bookings.");
        return;
      }

      const data = await response.json();

      if (!Array.isArray(data)) {
        setAdminMessage("Invalid booking response.");
        return;
      }

      setAdminBookings(data);
      setAdminMessage(
        data.length === 0 ? "No bookings found." : ""
      );
    } catch (error) {
      setAdminMessage("Server connection failed.");
    }
  }

  // BOOKING

  async function handleBooking(e) {
    e.preventDefault();

    if (!loggedInUser) {
      setBookingMessage("Please login first.");
      return;
    }

    if (!bookingDate || Number(people) < 1 ||
        Number(people) > 20) {
      setBookingMessage("Please enter valid booking details.");
      return;
    }

    setBookingMessage("Submitting booking request...");

    try {
      const response = await fetch(API + "/bookings", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": "Bearer " + loggedInUser.token
        },
        body: JSON.stringify({
          name: loggedInUser.name,
          email: loggedInUser.email,
          trekName: selectedTrek,
          bookingDate,
          people: Number(people)
        })
      });

      const data = await response.json();

      if (response.ok) {
        setBookingMessage(
          (data.message || "Booking request submitted!") +
          " Booking ID: " + (data.bookingId ?? data.id ?? "-") +
          ". Status: " + (data.status || "Pending")
        );

        setBookingDate("");
        setPeople(1);
      } else {
        setBookingMessage(data.message || "Booking failed.");
      }
    } catch (error) {
      setBookingMessage("Server connection failed.");
    }
  }

  function chooseTrek(trekName) {
    setSelectedTrek(trekName);

    if (!loggedInUser) {
      setMessage("Please login to submit a booking request.");
      window.location.hash = "login";
      return;
    }

    setBookingMessage("");
    window.location.hash = "booking";

    setTimeout(() => {
      document.getElementById("booking")
        ?.scrollIntoView({ behavior: "smooth" });
    }, 100);
  }

  return h("div", null,

    // NAVBAR

    h("nav", null,
      h("h2", null, "Himalayan Trekkers Guide"),

      h("div", { className: "nav-links" },
        h("a", { href: "#home" }, "Home"),
        h("a", { href: "#treks" }, "Treks"),

        !loggedInUser &&
          h("a", { href: "#register" }, "Register"),

        !loggedInUser &&
          h("a", { href: "#login" }, "Login"),

        loggedInUser &&
          h("a", { href: "#dashboard" }, "Dashboard"),

        loggedInUser &&
          h("a", { href: "#booking" }, "Book Trek"),

        isAdmin &&
          h("button", {
            type: "button",
            onClick: openAdmin
          }, "Admin Dashboard"),

        h("a", { href: "#about" }, "About")
      )
    ),

    // HOME

    h("section", { id: "home", className: "hero" },
      h("h1", null, "Explore the Himalayas"),
      h("p", null,
        "Discover beautiful trekking destinations in Himachal Pradesh."
      ),
      h("a", {
        href: "#treks",
        className: "btn"
      }, "Explore Treks")
    ),

    // TREKS

    h("section", { id: "treks", className: "container" },
      h("h2", null, "Popular Treks"),

      h("input", {
        type: "text",
        placeholder: "Search treks...",
        value: search,
        onChange: e => setSearch(e.target.value)
      }),

      h("div", { className: "trek-container" },
        filtered.map(t =>
          h("div", { className: "trek-card", key: t.name },
            h("img", { src: t.image, alt: t.name }),
            h("h3", null, t.name),
            h("p", null, "Location: " + t.location),
            h("p", null, "Difficulty: " + t.level),

            h("button", {
              type: "button",
              onClick: () => chooseTrek(t.name)
            }, "Book This Trek")
          )
        )
      )
    ),

    // REGISTER

    !loggedInUser && h("section", {
      id: "register",
      className: "form-section"
    },
      h("h2", null, "Create Account"),

      h("form", { onSubmit: handleRegister },
        h("input", {
          type: "text",
          name: "name",
          placeholder: "Full Name",
          required: true
        }),

        h("input", {
          type: "email",
          name: "email",
          placeholder: "Email Address",
          required: true
        }),

        h("input", {
          type: "password",
          name: "password",
          placeholder: "Create Password",
          minLength: 8,
          required: true
        }),

        h("button", { type: "submit" }, "Register")
      ),

      h("p", null, message)
    ),

    // LOGIN

    !loggedInUser && h("section", {
      id: "login",
      className: "form-section"
    },
      h("h2", null, "Login"),

      h("form", { onSubmit: handleLogin },
        h("input", {
          type: "email",
          name: "email",
          placeholder: "Email Address",
          required: true
        }),

        h("input", {
          type: "password",
          name: "password",
          placeholder: "Password",
          required: true
        }),

        h("button", { type: "submit" }, "Login")
      ),

      h("p", null, message)
    ),

    // USER DASHBOARD

    loggedInUser && h("section", {
      id: "dashboard",
      className: "dashboard"
    },
      h("h2", null, "Welcome to Your Dashboard!"),
      h("h3", null, "Hello, " + loggedInUser.name),
      h("p", null, "Email: " + loggedInUser.email),
      h("p", null, "Role: " + loggedInUser.role),
      h("p", null, "You are successfully logged in."),

      h("button", {
        type: "button",
        onClick: () => {
          window.location.hash = "booking";
          document.getElementById("booking")
            ?.scrollIntoView({ behavior: "smooth" });
        }
      }, "Book Your Trek"),

      isAdmin && h("button", {
        type: "button",
        onClick: openAdmin
      }, "Admin Dashboard"),

      h("button", {
        type: "button",
        onClick: handleLogout
      }, "Logout")
    ),

    // ADMIN DASHBOARD

    isAdmin && showAdmin && h("section", {
      id: "admin",
      className: "admin-panel"
    },

      h("h2", null, "Admin Control Panel"),
      h("p", null, "Himalayan Trekkers Guide"),

      // STATISTICS

      h("div", { className: "admin-stats" },

        h("div", { className: "admin-stat" },
          h("h3", null, adminBookings.length),
          h("p", null, "Total Bookings")
        ),

        h("div", { className: "admin-stat" },
          h("h3", null, pendingBookings.length),
          h("p", null, "Pending Bookings")
        ),

        h("div", { className: "admin-stat" },
          h("h3", null, confirmedBookings.length),
          h("p", null, "Confirmed Bookings")
        ),

        h("div", { className: "admin-stat" },
          h("h3", null, "—"),
          h("p", null, "Registered Users")
        )
      ),

      // TABS

      h("div", { className: "admin-tabs" },

        h("button", {
          className: adminTab === "overview" ? "active-tab" : "",
          onClick: () => setAdminTab("overview")
        }, "Overview"),

        h("button", {
          className: adminTab === "bookings" ? "active-tab" : "",
          onClick: () => setAdminTab("bookings")
        }, "All Bookings"),

        h("button", {
          className: adminTab === "users" ? "active-tab" : "",
          onClick: () => setAdminTab("users")
        }, "Registered Users")
      ),

      // OVERVIEW

      adminTab === "overview" && h("div", {
        className: "admin-content"
      },
        h("h3", null, "Dashboard Overview"),
        h("p", null, "Welcome, " + loggedInUser.name),
        h("p", null, "Total booking requests: " + adminBookings.length),
        h("p", null, "Pending: " + pendingBookings.length),
        h("p", null, "Confirmed: " + confirmedBookings.length),

        h("button", {
          onClick: openAdmin
        }, "Refresh Dashboard")
      ),

      // ALL BOOKINGS

      adminTab === "bookings" && h("div", {
        className: "admin-content"
      },

        h("h3", null, "All Booking Requests"),

        h("input", {
          type: "text",
          placeholder: "Search name, email or trek...",
          value: bookingSearch,
          onChange: e => setBookingSearch(e.target.value)
        }),

        h("p", null, adminMessage),

        h("div", { className: "admin-records" },

          adminBookings
            .filter(b =>
              [b.name, b.email, b.trekName]
                .join(" ")
                .toLowerCase()
                .includes(bookingSearch.toLowerCase())
            )
            .map(b =>
              h("div", {
                className: "admin-record",
                key: b.id
              },
                h("h3", null, "Booking #" + b.id),
                h("p", null, "Name: " + b.name),
                h("p", null, "Email: " + b.email),
                h("p", null, "Trek: " + b.trekName),
                h("p", null, "Date: " + b.bookingDate),
                h("p", null, "People: " + b.people),
                h("p", null, "Status: " + b.status)
              )
            )
        ),

        h("button", {
          onClick: openAdmin
        }, "Refresh Bookings")
      ),

      // REGISTERED USERS

      adminTab === "users" && h("div", {
        className: "admin-content"
      },
        h("h3", null, "Registered Users"),

        h("input", {
          type: "text",
          placeholder: "Search registered users...",
          value: userSearch,
          onChange: e => setUserSearch(e.target.value)
        }),

        h("div", { className: "admin-record" },
          h("h3", null, "Users Database"),
          h("p", null,
            "Registered users list is not connected yet."
          ),
          h("p", null,
            "Real user records will appear after a verified database connection is added."
          )
        )
      )
    ),

    // BOOKING FORM

    loggedInUser && h("section", {
      id: "booking",
      className: "form-section"
    },
      h("h2", null, "Book Your Trek"),
      h("p", null, "Name: " + loggedInUser.name),
      h("p", null, "Email: " + loggedInUser.email),

      h("form", { onSubmit: handleBooking },
        h("label", null, "Select Trek"),

        h("select", {
          value: selectedTrek,
          onChange: e => setSelectedTrek(e.target.value)
        },
          treks.map(t =>
            h("option", {
              key: t.name,
              value: t.name
            }, t.name)
          )
        ),

        h("label", null, "Booking Date"),

        h("input", {
          type: "date",
          value: bookingDate,
          onChange: e => setBookingDate(e.target.value),
          required: true
        }),

        h("label", null, "Number of People"),

        h("input", {
          type: "number",
          min: "1",
          max: "20",
          value: people,
          onChange: e => setPeople(e.target.value),
          required: true
        }),

        h("button", {
          type: "submit"
        }, "Submit Booking")
      ),

      h("p", null, bookingMessage),

      h("p", null,
        "Booking requests remain pending until reviewed and confirmed by the trek operator. Minors need parent or guardian approval."
      )
    ),

    // ABOUT

    h("section", { id: "about", className: "about" },
      h("h2", null, "About Us"),
      h("p", null,
        "Himalayan Trekkers Guide helps visitors discover trekking destinations in Himachal Pradesh."
      )
    ),

    // FOOTER

    h("footer", null,
      h("p", null,
        "© 2027 Himalayan Trekkers Guide. All Rights Reserved."
      )
    )
  );
}

ReactDOM.createRoot(
  document.getElementById("root")
).render(h(App));
