const {Router} = require("express");
const multer = require("multer");
const path = require("path");
const router = Router();
const Blog = require("../models/blogs");
const comment = require("../models/comments");

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, path.resolve(`./public/uploads/`));
  },
  filename: function (req, file, cb) {
    const fileName = `${Date.now()}-${file.originalname}`;
    cb(null, fileName);
  }
});
const upload = multer({ storage: storage });

router.get("/addBlog", (req,res) => {
    return res.render("addBlog",{
        user: req.user,
    });
});

router.post("/", upload.single('coverImage') , async (req,res) => {
    const {body, title} = req.body;
    const blogDoc = await Blog.create({
        title,
        body,
        createdBY: req.user._id || req.user.id,
        coverImageUrl: req.file ? `/uploads/${req.file.filename}` : undefined,
    });
    return res.redirect(`/blog/${blogDoc._id}`);
});

router.get("/:id",async (req,res) => {
    const blogDoc = await Blog.findById(req.params.id).populate("createdBY");
    const comments = await comment.find({ blogId: req.params.id }).populate("commentBy");
    return res.render("readBLog", {
        user: req.user,
        blog: blogDoc,
        comments,
    })
});

router.post("/comment/:blogId", async (req,res) => {
     await comment.create({
        content: req.body.content,
        blogId: req.params.blogId,
        commentBy: req.user._id || req.user.id,
    });
    res.redirect(`/blog/${req.params.blogId}`);

});


module.exports = router;