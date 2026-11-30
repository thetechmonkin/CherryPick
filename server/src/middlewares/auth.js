const isAdminAuthenticated = (req, res, next) => {
    console.log('Admin route accessed');
   const adminToken = "xyz";

   isAdminAuthenticated = adminToken === "xyz";

   if (!isAdminAuthenticated) {
        res.status(401).send('Unauthorized: Admin authentication failed');
   } else {
        next(); // Proceed to the next middleware or route handler
   }
}

const isUserAuthenticated = (req, res, next) => {
    console.log('User route accessed');
    const userToken = "abc";

    isUserAuthenticated = userToken === "abc";

    if (!isUserAuthenticated) {
        res.status(401).send('Unauthorized: User authentication failed');
    } else {
        next(); // Proceed to the next middleware or route handler
    }
}

module.exports = { isAdminAuthenticated, isUserAuthenticated };