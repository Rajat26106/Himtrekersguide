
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
  const [processingId, setProcessingId] = React.useState(null);

  const isAdmin = loggedInUser?.role === "ADMIN";

  const filtered = treks.filter(t =>
    t.name.toLowerCase().includes(search.toLowerCase())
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

  // CONFIRM / REJECT BOOKING

  async function updateBookingStatus(id, action) {
    if (!isAdmin || processingId !== null) return;

    const actionText =
      action === "confirm" ? "Confirm" : "Reject";

    if (!window.confirm(actionText + " this booking?")) {
      return;
    }

    setProcessingId(id);
    setAdminMessage("Updating booking...");

    try {
      const response = await fetch(
        API + "/admin/bookings/" + id + "/" + action,
        {
          method: "POST",
          headers: {
            "Authorization": "Bearer " + loggedInUser.token
          }
        }
      );

      const data = await response.json();

      if (!response.ok) {
        setAdminMessage(data.message || "Booking update failed.");
        return;
      }

      setAdminMessage(data.message || "Booking updated.");

      // Refresh booking list

      const refreshResponse = await fetch(
        API + "/admin/bookings",
        {
          method: "GET",
          headers: {
            "Authorization": "Bearer " + loggedInUser.token
          }
        }
      );

      if (refreshResponse.ok) {
        const updatedBookings = await refreshResponse.json();

        if (Array.isArray(updatedBookings)) {
          setAdminBookings(updatedBookings);
        }
      }

    } catch (error) {
      setAdminMessage("Server connection failed.");
    } finally {
      setProcessingId(null);
    }
  }

  // ADMIN STATISTICS

  const pendingBookings = adminBookings.filter(b =>
    String(b.status).toLowerCase() === "pending"
  ).length;

  const confirmedBookings = adminBookings.filter(b =>
    String(b.status).toLowerCase() === "confirmed"
  ).length;

  const cancelledBookings = adminBookings.filter(b =>
    String(b.status).toLowerCase() === "cancelled"
  ).length;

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

            h("img", {
              src: t.image,
              alt: t.name
            }),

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

    // REGISTER FORM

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
          required: true
        }),

        h("button", {
          type: "submit"
        }, "Register")
      ),

      h("p", null, message)
    ),

    // LOGIN FORM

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

        h("button", {
          type: "submit"
        }, "Login")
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
      className: "admin-dashboard"
    },

      h("h2", null, "Admin Dashboard"),

      h("div", { className: "admin-stats" },

        h("div", { className: "stat-card" },
          h("p", null, "Total Bookings"),
          h("h3", null, adminBookings.length)
        ),

        h("div", { className: "stat-card" },
          h("p", null, "Pending Bookings"),
          h("h3", null, pendingBookings)
        ),

        h("div", { className: "stat-card" },
          h("p", null, "Confirmed Bookings"),
          h("h3", null, confirmedBookings)
        ),

        h("div", { className: "stat-card" },
          h("p", null, "Cancelled Bookings"),
          h("h3", null, cancelledBookings)
        )
      ),

      h("button", {
        type: "button",
        onClick: openAdmin
      }, "Refresh Bookings"),

      h("p", null, adminMessage),

      h("h2", null, "Booking History"),

      h("div", { className: "admin-table" },

        h("table", null,

          h("thead", null,
            h("tr", null,
              [
                "ID",
                "Name",
                "Email",
                "Trek",
                "Date",
                "People",
                "Status",
                "Action"
              ].map(title =>
                h("th", { key: title }, title)
              )
            )
          ),

          h("tbody", null,

            adminBookings.map(b =>
              h("tr", { key: b.id },

                h("td", null, b.id),
                h("td", null, b.name),
                h("td", null, b.email),
                h("td", null, b.trekName),
                h("td", null, b.bookingDate),
                h("td", null, b.people),

                h("td", {
                  className: String(b.status).toLowerCase()
                }, b.status),

                // CONFIRM / REJECT BUTTONS

                h("td", null,

                  String(b.status).toUpperCase() === "PENDING" ?

                    h("div", null,

                      h("button", {
                        type: "button",
                        disabled: processingId === b.id,
                        onClick: () =>
                          updateBookingStatus(b.id, "confirm")
                      },
                        processingId === b.id ?
                          "Please wait..." : "Confirm"
                      ),

                      h("button", {
                        type: "button",
                        disabled: processingId === b.id,
                        onClick: () =>
                          updateBookingStatus(b.id, "reject")
                      }, "Reject")

                    ) :

                    h("span", null, "Processed")
                )
              )
            )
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

    h("section", {
      id: "about",
      className: "about"
    },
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
