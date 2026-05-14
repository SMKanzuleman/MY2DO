const express=require("express")
const router=express.Router()
const auth= require("../middlewares/auth.middleware")
const {
  getAllTasks,
  getsingleTask,
  deleteSingleTask,
  deleteAllTasks,
  createNewTask,
  updateTask
} = require("../controllers/task.controllers");


//Get all Task

router.get("/",auth,getAllTasks)

//Get a single task

router.get("/:id", auth, getsingleTask)

//Add a new task

router.post("/", auth, createNewTask)

//update single task

router.put("/:id", auth, updateTask)

//Delete a task

router.delete("/:id", auth, deleteSingleTask)

//Delete all tasks

router.delete("/", auth, deleteAllTasks)

module.exports = router;