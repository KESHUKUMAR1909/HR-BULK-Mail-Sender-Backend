const express = require("express");
const nodemailer = require("nodemailer");
const XLSX = require("xlsx");
const path = require("path");

const app = express();

// ======================
// READ EXCEL FILE
// ======================

const workbook = XLSX.readFile(
    "Company Wise HR Contacts - HR Contacts.xlsx"
);

const sheetName = workbook.SheetNames[0];

const worksheet = workbook.Sheets[sheetName];

const data = XLSX.utils.sheet_to_json(worksheet);

console.log("Total Records:", data.length);

// ======================
// NODEMAILER TRANSPORTER
// ======================

const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
        user: "YOUR_EMAIL",
        pass: "YOUR PASSWORD"
    }
});

// ======================
// SEND EMAIL FUNCTION
// ======================

async function sendEmails() {

    for (const row of data) {

        // Excel Column Names
        const name = row.Name ? row.Name.trim() : "Hiring Team";
        const email = row.Email;
        const company = row.Company || "your company";

        // Skip Empty Email
        if (!email) {
            console.log("❌ Email not found");
            continue;
        }

        // =========================
        // CHECK FIRST LETTER
        // =========================

        const firstLetter = name[0].toLowerCase();

        // Example:
        // Skip names starting with "a"

        if (firstLetter === "a") {
            console.log(`⏭️ Skipped: ${name}`);
            continue;
        }

        

        try {

            const info = await transporter.sendMail({

                from: "keshukumar1909@gmail.com",

                to: email,

                subject: "Application for Full Stack Developer Position",

                html: `
                    <p>Dear ${name},</p>

                    <p>
                        I hope you are doing well.
                    </p>

                    <p>
                        I came across your profile while exploring opportunities at 
                        <b>${company}</b> and wanted to express my interest in 
                        Full Stack Developer roles.
                    </p>

                    <p>
                        I have hands-on experience with the MERN stack including 
                        React.js, Node.js, Express.js, MongoDB, Redux Toolkit,
                        REST APIs, authentication systems, and scalable backend development.
                    </p>

                    <p>
                        Please find my resume attached for your consideration.
                    </p>

                    <p>
                        Regards,<br/>
                        <b>Keshu Kumar</b>
                    </p>
                `,

                attachments: [
                    {
                        filename: "KeshuResume.pdf",
                        path: path.join(__dirname, "KeshuResume.pdf")
                    }
                ]

            });

            console.log(`✅ Email Sent To: ${email}`);

        } catch (error) {

            console.log(`❌ Failed For: ${email}`);
            console.log(error.message);

        }
    }
}

// ======================
// HOME ROUTE
// ======================

app.get("/", (req, res) => {

    res.send("Email Sender Running");

});

// ======================
// START SERVER
// ======================

app.listen(3000, async () => {

    console.log("🚀 Server Running On Port 3000");

    await sendEmails();

});