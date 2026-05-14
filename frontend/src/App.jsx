import "react-toastify/dist/ReactToastify.css";
import { useState, useEffect, useContext } from "react"; // Added useContext
import axios from "axios";
import { FaTasks } from "react-icons/fa";
import { ImRadioUnchecked } from "react-icons/im";
import { MdDelete } from "react-icons/md";
import { FiDelete } from "react-icons/fi";
import { FaCircleCheck } from "react-icons/fa6";
import { ToastContainer, toast } from "react-toastify";
import Loading from "./components/loading";
import { AuthContext } from "./context/AuthContext"; // Import Context
import Login from "./components/Login";
import Register from "./components/Register";
import VerifyOTP from "./components/VerifyOTP";

const API_URL = import.meta.env.VITE_API_URL;

const App = () => {
  const { token, logout } = useContext(AuthContext); // Access Auth State
  const [tasks, setTasks] = useState([]);
  const [task, setTask] = useState("");
  const [type, settype] = useState("Task");
  const [loading, setLoading] = useState(true);

  // View state for Auth forms
  const [view, setView] = useState("login"); // 'login', 'register', or 'verify'
  const [tempEmail, setTempEmail] = useState("");

  //--------------------------------------HandlerFunctions------------------------------

  const fetchTasks = async () => {
    if (!token) return; // Don't fetch if not logged in
    try {
      const res = await axios.get(API_URL);
      setTasks(res.data);
      setLoading(false);
    } catch (error) {
      setLoading(false);
      console.log(error);
    }
  };

  useEffect(() => {
    if (token) {
      fetchTasks();
    } else {
      setLoading(false); // Stop loading if no token to show login screen
    }
  }, [token]);

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    try {
      if (task.length == 0) {
        toast.error("You did not enter any task", {
          position: "top-right",
          autoClose: 1000,
          theme: "dark",
        });
      } else {
        await axios.post(API_URL, { task, type });
        setTask("");
        settype("Task");
        fetchTasks();
        toast.success("Task added!");
      }
    } catch (error) {
      toast.error(error.response?.data?.message || "Error adding task");
    }
  };

  const deltask = async (id) => {
    try {
      if (window.confirm("Do you want to delete this task?")) {
        await axios.delete(`${API_URL}/${id}`);
        fetchTasks();
      }
    } catch (error) {
      toast.error("Delete failed");
    }
  };

  const markDone = async (id, currentIdx) => {
    try {
      await axios.put(`${API_URL}/${id}`, { isDone: !currentIdx });
      fetchTasks();
    } catch (error) {
      console.error(error);
    }
  };

  const delALL = async () => {
    try {
      if (window.confirm("Are you sure you want to delete all tasks?")) {
        await axios.delete(API_URL);
        fetchTasks();
      }
    } catch (error) {
      console.log(error);
    }
  };

  //--------------------------------------Auth Rendering------------------------------

  if (!token) {
    return (
      <div className="flex flex-col justify-center items-center min-h-screen w-full bg-gray-950 text-white">
        {loading ? (
          <Loading />
        ) : (
          <div className="w-[85%] lg:w-[30%] bg-gray-900/60 p-10 rounded-2xl border border-blue-900/30">
            {view === "login" && (
              <>
                <Login />
                <p className="text-sm mt-5 text-center text-white/50">
                  Don't have an account?{" "}
                  <span className="text-blue-500 cursor-pointer hover:underline" onClick={() => setView("register")}>
                    Register
                  </span>
                </p>
              </>
            )}

            {view === "register" && (
              <>
                <Register 
                  onRegisterSuccess={(email) => {
                    setTempEmail(email);
                    setView("verify");
                  }} 
                />
                <p className="text-sm mt-5 text-center text-white/50">
                  Already have an account?{" "}
                  <span className="text-blue-500 cursor-pointer hover:underline" onClick={() => setView("login")}>
                    Login
                  </span>
                </p>
              </>
            )}

            {view === "verify" && (
              <VerifyOTP 
                email={tempEmail} 
                onVerifySuccess={() => setView("login")} 
              />
            )}
          </div>
        )}
        <ToastContainer />
      </div>
    );
  }

  //--------------------------------------Todo List Rendering------------------------------

  return (
    <>
      {loading ? (
        <Loading />
      ) : (
        <div className="flex flex-col justify-start items-center min-h-screen w-full bg-gray-950 py-10 gap-5">
          {/* Header */}
          <div className="lg:w-[70%] w-[85%] h-25 bg-gray-900/60 flex justify-between px-10 items-center rounded-xl">
            <div className="flex flex-col justify-start gap-0.5">
              <h1 className="text-4xl font-extrabold text-white">
                Todo <span className="text-blue-600">App</span>
              </h1>
              <h2 className="text-white/50 text-xs">Manage your private tasks</h2>
            </div>
            <button 
              onClick={logout}
              className="bg-red-600/20 text-red-500 border border-red-600/50 px-4 py-2 rounded-lg text-xs hover:bg-red-600 hover:text-white transition-all"
            >
              Logout
            </button>
          </div>

          {/* Form */}
          <div className="lg:w-[70%] w-[85%] bg-gray-900/60 rounded-2xl px-10 min-h-22 flex items-center gap-3 lg:py-7 py-10 ">
            <form onSubmit={handleFormSubmit} className="w-full flex lg:gap-0 gap-5 lg:flex-row flex-col ">
              <input
                type="text"
                value={task}
                className="bg-blue-950/30 w-full lg:w-[80%] py-3 border border-blue-950 rounded focus:outline-0 px-5 text-white text-sm lg:rounded-l-2xl"
                placeholder="Enter what you want to remember..."
                onChange={(e) => setTask(e.target.value)}
              />
              <select
                className="bg-white w-full lg:w-[20%] px-2 py-3 lg:rounded-r-2xl focus:outline-0 text-black"
                value={type}
                onChange={(e) => settype(e.target.value)}
              >
                <option value="Task">Task</option>
                <option value="Productivity">Productivity</option>
                <option value="Health">Health</option>
                <option value="Study">Study</option>
                <option value="Coding">Coding</option>
                <option value="Personal">Personal</option>
              </select>
              <button className="bg-blue-600 px-7 py-3 font-semibold transition-all ease-in-out hover:scale-105 active:scale-95 rounded-xl lg:ml-5 text-white" type="submit">
                Submit
              </button>
            </form>
          </div>

          {/* TaskList */}
          {tasks.length > 0 && (
            <div className="lg:w-[70%] w-[85%] flex justify-between px-5">
              <p className="text-blue-600 font-bold">Your Tasks ({tasks.length})</p>
              <button className="flex items-center gap-2 text-red-600 hover:scale-105 active:scale-95" onClick={delALL}>
                <span>Clear All</span> <FiDelete />
              </button>
            </div>
          )}

          <ul className="flex flex-col gap-5 justify-center lg:w-[70%] w-[85%]">
            {tasks.map((taskItem) => (
              <div key={taskItem._id} className="w-full bg-gray-900/60 min-h-20 rounded-xl flex justify-between items-center px-10 py-5 gap-1 border border-white/5">
                <div className="w-full flex flex-col justify-between gap-2">
                  <h1 className="text-white text-[10px] uppercase font-bold py-1 bg-blue-600/30 w-20 text-center rounded-full">
                    {taskItem.type}
                  </h1>
                  <p className={`text-white text-justify font-mono text-[16px] tracking-tighter pr-5 ${taskItem.isDone ? "line-through text-white/30" : "text-white"}`}>
                    {taskItem.task}
                  </p>
                </div>
                <div className="h-full flex justify-center items-center gap-5">
                  <MdDelete className="text-red-600 cursor-pointer hover:scale-125 transition-all" onClick={() => deltask(taskItem._id)} size={22} />
                  <div className="cursor-pointer text-blue-600 hover:scale-125 transition-all" onClick={() => markDone(taskItem._id, taskItem.isDone)}>
                    {taskItem.isDone ? <FaCircleCheck size={20} /> : <ImRadioUnchecked size={18} />}
                  </div>
                </div>
              </div>
            ))}
          </ul>
          <ToastContainer />
        </div>
      )}
    </>
  );
};

export default App;