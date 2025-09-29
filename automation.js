const fs = require("fs-extra");
const path = require("path");
const csv = require("csv-parser");

const results = [];

const randomWord = () => {
  const words = ["Quick", "Fast", "Speedy"];
  return words[Math.floor(Math.random() * words.length)];
};

fs.createReadStream("websites.csv")
  .pipe(csv())
  .on("data", (row) => results.push(row))
  .on("end", () => {
    results.forEach((row) => {
      const domainFolder = path.join(__dirname, "build", row.domain);

      // Copy template into build/{domain}
      fs.copySync(path.join(__dirname, "template"), domainFolder);

      // Update Hero.jsx
      const heroPath = path.join(domainFolder, "src", "components", "Hero.jsx");
      let heroContent = fs.readFileSync(heroPath, "utf-8");
      heroContent = heroContent.replace(
        "[[ Quick | Fast | Speedy ]]",
        randomWord()
      );
      fs.writeFileSync(heroPath, heroContent);

      // Update Contact.jsx
      const contactPath = path.join(
        domainFolder,
        "src",
        "components",
        "Contact.jsx"
      );
      let contactContent = fs.readFileSync(contactPath, "utf-8");
      contactContent = contactContent
        .replace("{{ phone }}", row.phone)
        .replace("{{ address }}", row.address);
      fs.writeFileSync(contactPath, contactContent);

      console.log(`Generated site for ${row.domain}`);
    });
  });
