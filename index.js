const db = require("./config/database.js");
const express = require("express");
const hbs = require("hbs");
const session = require("express-session");
const flash = require("connect-flash");

const app = express();

app.set("view engine", "hbs");

// Middleware
app.use(express.static("public"));
app.use(express.urlencoded({ extended: false }));
app.use(
  session({
    secret: "dumways",
    resave: false,
    saveUninitialized: true,
  }),
);
app.use(flash());

// HOME
app.get("/", function (req, res) {
  res.render("home");
});

app.get("/contact", function (req, res) {
  res.render("contact");
});

//route my project
app.get("/my-project", async function (req, res) {
  try {
    const result = await db.query(`
      SELECT
        p.*,
        STRING_AGG(t.technology_name, ',') AS technologies
      FROM projects p
      LEFT JOIN technologies t
      ON p.id = t.project_id
      GROUP BY p.id
      ORDER BY p.id DESC
    `);

    res.render("my-project", {
      projects: result.rows,
      success: req.flash("success"),
      error: req.flash("error"),
    });
  } catch (error) {
    console.log(error);
  }
});

// CREATE
app.post("/my-project", async function (req, res) {
  try {
    const { projectName, description, startDate, endDate, image, nodejs, reactjs, nextjs, typescript } = req.body;
    if (!projectName || !description || !startDate || !endDate || !image) {
      return res.send("Semua field wajib diisi!");
    }

    const result = await db.query(
      `INSERT INTO projects
      (user_id, project_name, description, start_date, end_date, image)
      VALUES ($1,$2,$3,$4,$5,$6)
      RETURNING id`,
      [1, projectName, description, startDate, endDate, image],
    );

    const projectId = result.rows[0].id;

    const technologies = [];

    if (nodejs) technologies.push("Node.js");
    if (reactjs) technologies.push("React.js");
    if (nextjs) technologies.push("Next.js");
    if (typescript) technologies.push("TypeScript");

    for (const tech of technologies) {
      await db.query("INSERT INTO technologies(project_id, technology_name) VALUES ($1,$2)", [projectId, tech]);
    }

    req.flash("success", "Project berhasil ditambahkan");
    res.redirect("/my-project");
  } catch (err) {
    console.log(err);
  }
});

// DETAIL
app.get("/project/:id", async function (req, res) {
  try {
    const { id } = req.params;

    const project = await db.query("SELECT * FROM projects WHERE id = $1", [id]);

    const technologies = await db.query("SELECT * FROM technologies WHERE project_id = $1", [id]);

    res.render("project-detail", {
      project: project.rows[0],
      technologies: technologies.rows,
      success: req.flash("success"),
    });
  } catch (err) {
    console.log(err);
  }
});

// EDIT PAGE
app.get("/edit-project/:id", async function (req, res) {
  try {
    const { id } = req.params;

    const project = await db.query(
      `SELECT
        id,
        project_name,
        description,
        TO_CHAR(start_date, 'YYYY-MM-DD') AS start_date,
        TO_CHAR(end_date, 'YYYY-MM-DD') AS end_date,
        image
      FROM projects
      WHERE id = $1`,
      [id],
    );

    const technologies = await db.query("SELECT technology_name FROM technologies WHERE project_id = $1", [id]);

    res.render("edit-project", {
      project: project.rows[0],
      technologies: technologies.rows,
    });
  } catch (err) {
    console.log(err);
  }
});

// UPDATE
app.post("/edit-project/:id", async function (req, res) {
  try {
    const { id } = req.params;

    const { projectName, description, startDate, endDate, image, nodejs, reactjs, nextjs, typescript } = req.body;
    if (!projectName || !description || !startDate || !endDate || !image) {
      return res.send("Semua field wajib diisi!");
    }
    // Update tabel projects
    await db.query(
      `
  UPDATE projects
  SET
    project_name=$1,
    description=$2,
    start_date=$3,
    end_date=$4,
    image=$5
  WHERE id=$6
  `,
      [projectName, description, startDate, endDate, image, id],
    );

    // Hapus technology lama
    await db.query("DELETE FROM technologies WHERE project_id = $1", [id]);

    // Simpan technology baru
    const technologies = [];

    if (nodejs) technologies.push("Node.js");
    if (reactjs) technologies.push("React.js");
    if (nextjs) technologies.push("Next.js");
    if (typescript) technologies.push("TypeScript");

    for (const tech of technologies) {
      await db.query("INSERT INTO technologies(project_id, technology_name) VALUES ($1,$2)", [id, tech]);
    }
    req.flash("success", "Project berhasil diupdate");
    res.redirect("/my-project");
  } catch (err) {
    console.log(err);
  }
});

//DELETE
app.get("/delete-project/:id", async function (req, res) {
  try {
    const { id } = req.params;

    await db.query("DELETE FROM technologies WHERE project_id=$1", [id]);

    await db.query("DELETE FROM projects WHERE id=$1", [id]);
    req.flash("success", "Project berhasil dihapus");
    res.redirect("/my-project");
  } catch (err) {
    console.log(err);
  }
});

//koneksi database
db.connect()
  .then(() => {
    console.log("database connected");
  })
  .catch((err) => {
    console.log("err");
  });

//SERVER
app.listen(3000, function () {
  console.log("Server berjalan di port 3000");
});
