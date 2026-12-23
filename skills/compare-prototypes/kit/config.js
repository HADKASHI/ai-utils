// What the comparison page offers. Replace every value; all lists but variants may go.
window.CONFIG = {
  title: "Feature name",
  lang: "en",          // language of the prototypes
  variants: [          // id = file name without .html
    { id: "a", name: "A: Short name", idea: "One sentence on how it works." },
    { id: "b", name: "B: Short name", idea: "One sentence on how it works." },
    { id: "c", name: "C: Short name", idea: "One sentence on how it works." },
  ],
  situations: [        // variants read proto.settings.situation
    { id: "typical", name: "A normal day" },
    { id: "empty", name: "Nothing yet" },
  ],
  switches: [          // open questions; variants read proto.settings.<id>
    // { id: "per", name: "Timer per", options: [{ id: "team", name: "Team" }, { id: "course", name: "Course" }] },
  ],
  views: [             // only when one variant has several live screens side by side;
                       // a view with a width and height keeps that size
    // { id: "admin", name: "Admin" }, { id: "wall", name: "Wall screen", width: 1920, height: 1080 },
  ],
  sizes: [             // no width = fill the space there is
    { id: "fit", name: "Fit" },
    { id: "phone", name: "Phone", width: 390, height: 844 },
    { id: "desktop", name: "Desktop", width: 1280, height: 800 },
  ],
};
