const nodemailer = require("nodemailer");


const transporter = nodemailer.createTransport({
    host: "sandbox.smtp.mailtrap.io",
    port: 25,
    secure: false, // Use true for port 465, false for port 587
    auth: {
        user: "b01004850ce8db",
        pass: "d69aa7eb77778e",
    },
});

module.exports = {
    sendMail: async (to, url) => {
        const info = await transporter.sendMail({
            from: 'Admin@hahah.com',
            to: to,
            subject: "request resetpassword email",
            text: "click vao day de reset", // Plain-text version of the message
            html: "click vao <a href=" + url + ">day</a> de reset", // HTML version of the message
        });

        console.log("Message sent:", info.messageId);
    },
    sendPasswordMail: async (to, username, password) => {
        const info = await transporter.sendMail({
            from: 'Admin@hahah.com',
            to: to,
            subject: "Your new account Information",
            text: `Hello,\nYour account has been created.\nUsername: ${username}\nPassword: ${password}`,
            html: `<p>Hello,</p><p>Your account has been created.</p><p><b>Username:</b> ${username}</p><p><b>Password:</b> ${password}</p>`,
        });

        console.log("Message sent:", info.messageId);
    }
}