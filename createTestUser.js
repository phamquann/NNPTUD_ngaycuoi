let mongoose = require('mongoose');
let userModel = require('./schemas/users');
let roleModel = require('./schemas/roles');

async function createTestAdmin() {
    await mongoose.connect('mongodb://localhost:27017/NNPTUD-S3');
    console.log("Connected to MongoDB.");

    let role = await roleModel.findOne({ name: 'ADMIN' });
    if (!role) {
        role = new roleModel({ name: 'ADMIN', description: 'Admin role' });
        await role.save();
    }

    let existingUser = await userModel.findOne({ username: 'quanadmin' });
    if (!existingUser) {
        let user = new userModel({
            username: 'quanadmin',
            password: 'Password123@',
            email: 'quanadmin@gmail.com',
            role: role._id,
            status: true
        });
        await user.save();
        console.log("Created successfully. Username: quanadmin, Password: Password123@");
    } else {
        console.log("User quanadmin already exists. You can login with it if you remember the password.");
    }

    await mongoose.disconnect();
}

createTestAdmin();
