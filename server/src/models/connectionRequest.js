const mongoose = require("mongoose");

const connectionRequestSchema = new mongoose.Schema({
    fromUserId: {
        type: mongoose.Schema.Types.ObjectId,
        required: true,
        ref: "User"
    },
    toUserId: {
        type: mongoose.Schema.Types.ObjectId,
        required: true,
        ref: "User"
    },
    action: {
        type: String,
        required: true,
        enum: {
            values: ["accepted", "rejected", "ignore", "interested"],
            message: `{VALUE} is incorrect status type`
        }
    }
},{
    timestamps: true
});

// Pre - save middleware is a function that is executed before a document is saved to the database. It allows you to perform operations or validations on the document before it is persisted. In this case, the pre-save middleware can be used to enforce certain rules or constraints on the connection request data before it is saved to the database.
connectionRequestSchema.pre("save", function() {
    const connectionRequest = this;

    if(connectionRequest.fromUserId.equals(connectionRequest.toUserId)) {
        throw new Error("fromUserId and toUserId can't be same")
    }

    // next() is a mandatory function that is called to indicate that the middleware has completed its task and the next middleware in the stack should be executed. It allows the request to proceed to the next middleware or route handler in the chain.
    // From mongoose 9 next is not required
    // next();
});

// Index and Compound indexes - Indexes are used to improve the performance of queries on a collection. They allow the database to quickly locate and access the data without having to scan the entire collection. 
// Compound indexes are indexes that include multiple fields, allowing for more complex queries to be optimized.

// Why not to use multiple indexes? 
// Ans - Using multiple indexes can lead to increased storage requirements and slower write operations, 
// as each index needs to be updated whenever the data in the collection changes.
connectionRequestSchema.index({fromUserId:1, toUserId:1});



const ConnectionRequest = mongoose.model("ConnectionRequest", connectionRequestSchema);

module.exports = ConnectionRequest;