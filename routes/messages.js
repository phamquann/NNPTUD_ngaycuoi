var express = require("express");
var router = express.Router();
var messageController = require("../controllers/messages");
var { CheckLogin } = require("../utils/authHandler");
var { uploadImage } = require("../utils/uploadHandler");

// Lấy message cuối cùng của mỗi cuộc trò chuyện liên quan đến user hiện tại
router.get("/", CheckLogin, async function (req, res, next) {
    try {
        let currentUserId = req.user._id;
        let lastMessages = await messageController.getLatestMessages(currentUserId);
        res.send(lastMessages);
    } catch (err) {
        res.status(400).send({ message: err.message });
    }
});

// Lấy toàn bộ tin nhắn giữa user hiện tại và userID
router.get("/:userID", CheckLogin, async function (req, res, next) {
    try {
        let currentUserId = req.user._id;
        let targetUserId = req.params.userID;

        let messages = await messageController.getMessagesWithUser(currentUserId, targetUserId);
        res.send(messages);
    } catch (err) {
        res.status(400).send({ message: err.message });
    }
});

// Gửi tin nhắn mới 
router.post("/", CheckLogin, uploadImage.single('file'), async function (req, res, next) {
    try {
        let currentUserId = req.user._id;
        let to = req.body.to;
        let type;
        let text;

        if (req.file) { // Khách hàng gửi đính kèm file
            type = 'file';
            text = "/uploads/" + req.file.filename;
        } else if (req.body.type === 'file' && req.body.text) { // Khách hàng gửi đường dẫn file (ảnh đã upload)
            type = 'file';
            text = req.body.text; 
        } else { // Khách hàng gửi nội dung văn bản
            type = 'text';
            text = req.body.text;
        }

        let message = await messageController.createMessage(currentUserId, to, type, text);
        res.send(message);
    } catch (err) {
        res.status(400).send({ message: err.message });
    }
});

module.exports = router;
