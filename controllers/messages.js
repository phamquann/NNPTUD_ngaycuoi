let messageModel = require('../schemas/messages');
let mongoose = require('mongoose');

module.exports = {
    getMessagesWithUser: async function (currentUserId, targetUserId) {
        return await messageModel.find({
            $or: [
                { from: currentUserId, to: targetUserId },
                { from: targetUserId, to: currentUserId }
            ]
        }).sort({ createdAt: 1 }) // Sắp xếp theo thời gian tăng dần
          .populate('from', 'username fullName avatarUrl')
          .populate('to', 'username fullName avatarUrl');
    },

    createMessage: async function (fromId, toId, type, text) {
        let newMessage = new messageModel({
            from: fromId,
            to: toId,
            messageContent: {
                type: type,
                text: text
            }
        });
        await newMessage.save();
        return await newMessage.populate(['from', 'to']);
    },

    getLatestMessages: async function (currentUserId) {
        // Chuyển currentUserId thành ObjectId để dùng trong aggregation
        let currentUserIdObj = new mongoose.Types.ObjectId(currentUserId);
        
        let messages = await messageModel.aggregate([
            {
                $match: {
                    $or: [
                        { from: currentUserIdObj },
                        { to: currentUserIdObj }
                    ]
                }
            },
            {
                $sort: { createdAt: -1 }
            },
            {
                $group: {
                    _id: {
                        $cond: [
                            { $eq: ["$from", currentUserIdObj] },
                            "$to",
                            "$from"
                        ]
                    },
                    latestMessage: { $first: "$$ROOT" }
                }
            },
            {
                $replaceRoot: { newRoot: "$latestMessage" }
            },
            {
                $sort: { createdAt: -1 }
            }
        ]);
        
        return await messageModel.populate(messages, [
            { path: 'from', select: 'username fullName avatarUrl' },
            { path: 'to', select: 'username fullName avatarUrl' }
        ]);
    }
}
