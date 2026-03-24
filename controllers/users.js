let userModel = require("../schemas/users");
let bcrypt = require('bcrypt');

module.exports = {
    CreateAnUser: async function (username, password, email, role,session,
        fullName, avatarUrl, status, loginCount
    ) {
        let newUser = new userModel({
            username: username,
            password: password,
            email: email,
            fullName: fullName,
            avatarUrl: avatarUrl,
            status: status,
            role: role,
            loginCount: loginCount
        })
        await newUser.save({session});
        return newUser;
    },
    FindUserByUsername: async function (username) {
        return await userModel.findOne({
            isDeleted: false,
            username: username
        })
    }, FindUserByEmail: async function (email) {
        return await userModel.findOne({
            isDeleted: false,
            email: email
        })
    },
    FindUserByToken: async function (token) {
        let result =  await userModel.findOne({
            isDeleted: false,
            forgotPasswordToken: token
        })
        if(result.forgotPasswordTokenExp>Date.now()){
            return result;
        }
        return false
    },
    CompareLogin: async function (user, password) {
        if (bcrypt.compareSync(password, user.password)) {
            user.loginCount = 0;
            await user.save()
            return user;
        }
        user.loginCount++;
        if (user.loginCount == 3) {
            user.lockTime = new Date(Date.now() + 24 * 60 * 60 * 1000);
            user.loginCount = 0;
        }
        await user.save()
        return false;
    },
    GetUserById: async function (id) {
        try {
            let user = await userModel.findOne({
                _id: id,
                isDeleted: false
            }).populate('role')
            return user;
        } catch (error) {
            return false;
        }
    },
    ImportUsersFromExcel: async function () {
        const ExcelJS = require('exceljs');
        const crypto = require('crypto');
        const path = require('path');
        const roleModel = require('../schemas/roles');
        const mailHandler = require('../utils/mailHandler');

        let userRole = await roleModel.findOne({ name: 'USER' });
        if (!userRole) {
            userRole = new roleModel({ name: 'USER', description: 'User role' });
            await userRole.save();
        }

        const workbook = new ExcelJS.Workbook();
        const filePath = path.join(__dirname, '../user.xlsx');
        await workbook.xlsx.readFile(filePath);
        const worksheet = workbook.worksheets[0];

        const importedUsers = [];
        const errors = [];

        // Skip header row if it contains 'username'
        for (let i = 2; i <= worksheet.rowCount; i++) {
            const row = worksheet.getRow(i);
            const usernameCell = row.getCell(1).value;
            const emailCell = row.getCell(2).value;

            if (!usernameCell || !emailCell) continue;

            let username = usernameCell.toString().trim();
            let email = typeof emailCell === 'object' && emailCell.text ? emailCell.text.trim() : emailCell.toString().trim();
            
            // Generate 16 char random password
            const password = crypto.randomBytes(8).toString('hex');

            let existingUser = await userModel.findOne({ $or: [{ username: username }, { email: email }] });
            if (existingUser) {
                errors.push(`Row ${i}: Username or Email already exists.`);
                continue;
            }

            try {
                let newUser = new userModel({
                    username: username,
                    password: password,
                    email: email,
                    role: userRole._id,
                    status: true
                });
                await newUser.save();

                // Send email
                await mailHandler.sendPasswordMail(email, username, password);
                importedUsers.push({ username: username, email: email, password: password });
            } catch (error) {
                errors.push(`Row ${i}: ${error.message}`);
            }
        }

        return { importedUsers, errors };
    }
}