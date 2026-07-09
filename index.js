const express = require("express");
const hbs = require("hbs");

const app = express();

app.set("view engine", "hbs");

// Middleware
app.use(express.static("public"));
app.use(express.urlencoded({ extended: false }));

// Data sementara
let projects = [];

// HOME
app.get("/", function (req, res) {
  res.render("home");
});

app.get("/contact", function (req, res) {
  res.render("contact");
});

app.get("/my-project", function (req, res) {
  res.render("my-project", {
    projects,
  });
});

// CREATE
app.post("/my-project", function (req, res) {
  const { projectName, startDate, endDate, description, nodejs, reactjs, nextjs, typescript, image } = req.body;
  const project = {
    id: projects.length,
    projectName,
    startDate,
    endDate,
    description,
    technologies: {
      nodejs,
      reactjs,
      nextjs,
      typescript,
    },
    image:
      image ||
      "https://id.images.search.yahoo.com/images/view;_ylt=AwrPpkxu.E5q_pE2JlPNQwx.;_ylu=c2VjA3NyBHNsawNpbWcEb2lkA2M5MjgyZTAwNjAzMDVhMGViN2VkMWE1ZjZjOWY0MGFjBGdwb3MDMTAEaXQDYmluZw--?back=https%3A%2F%2Fid.images.search.yahoo.com%2Fsearch%2Fimages%3Fp%3Dgambar%2Bteknologi%26type%3DE211ID885G0%26fr%3Dmcafee%26h%3D1073%26tt%3DGambar%2BTeknologi%2BKomputer%2BDalchaebi%26w%3D1920%26imgurl%3Dhttps%253A%252F%252Ffieldcontrol.com.br%252Fblog%252Fwp-content%252Fuploads%252F2018%252F07%252F4-shutterstock_766372171.jpg%26rurl%3Dhttps%253A%252F%252Fwww.dalchaebi.me%252Fgambar-teknologi-komputer%252F%26turl%3Dhttps%253A%252F%252Ftse1.mm.bing.net%252Fth%252Fid%252FOIP.6lt_mg_RWP1Hy_AfIAtSFAHaEI%253Fpid%253DApi%26tw%3D474%26th%3D264%26sigr%3D9fdVhDZJRWNB%26sigi%3DXtstiURjeu2T%26sigt%3DvQDGOeBa6BOR%26sigit%3D4A0ITn0GtOjt%26tab%3Dorganic%26ri%3D10&w=3976&h=1960&imgurl=static.vecteezy.com%2Fsystem%2Fresources%2Fpreviews%2F011%2F566%2F684%2Flarge_2x%2Fmodern-technology-background-photo.jpg&rurl=https%3A%2F%2Fwww.vecteezy.com%2Fphoto%2F11566684-modern-technology-background&size=901KB&p=gambar+teknologi&oid=c9282e0060305a0eb7ed1a5f6c9f40ac&fr2=&fr=mcafee&tt=Modern+Technology+Background+11566684+Stock+Photo+at+Vecteezy&b=0&ni=90&no=10&ts=&tab=organic&sigr=WUo5XkRIzEt4&sigb=aS_ilN_w4V2h&sigi=AA4b3_ZQ8Z5c&sigt=ln1XZ5zON0FF&.crumb=ghbKD0kvLCQ&fr=mcafee&type=E211ID885G0",
  };
  projects.push(project);

  res.redirect("/my-project");
});

// DETAIL
app.get("/project/:id", function (req, res) {
  const { id } = req.params;
  const project = projects.find(function (item) {
    return item.id == id;
  });
  res.render("project-detail", {
    project,
  });
});

// EDIT PAGE
app.get("/edit-project/:id", function (req, res) {
  const { id } = req.params;
  const project = projects.find(function (item) {
    return item.id == id;
  });
  res.render("edit-project", {
    project,
  });
});

// UPDATE
app.post("/edit-project/:id", function (req, res) {
  const { id } = req.params;

  const { projectName, startDate, endDate, description, nodejs, reactjs, nextjs, typescript, image } = req.body;
  projects[id] = {
    id: Number(id),
    projectName,
    startDate,
    endDate,
    description,
    technologies: {
      nodejs,
      reactjs,
      nextjs,
      typescript,
    },
    image,
  };
  res.redirect("/my-project");
});

//DELETE
app.get("/delete-project/:id", function (req, res) {
  const { id } = req.params;
  projects = projects.filter(function (item) {
    return item.id != id;
  });

  projects = projects.map(function (item, index) {
    return {
      ...item,
      id: index,
    };
  });
  res.redirect("/my-project");
});

//SERVER
app.listen(3000, function () {
  console.log("Server berjalan di port 3000");
});
