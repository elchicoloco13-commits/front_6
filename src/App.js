import { BrowserRouter, Routes, Route } from 'react-router-dom';

import "./components/Theme.css";
import "bootstrap/dist/css/bootstrap.min.css";
import './App.css';

// Components
import Header from './components/Header';
import Footer from './components/Footer';
import Navbar from "./components/Navbar";


// Pages
import Home from './pages/Home';
import Works from './pages/Works';
import Blog from './pages/Blog';
import Contact from './pages/Contact';
import BlogSingle from './pages/BlogSingle';
import Placements from './pages/Placements';
import PlacementSingle from './pages/PlacementSingle';
import ElementArchive from './pages/ElementArchive';
import Articles from './pages/Articles';
import ArticleSingle from './pages/ArticleSingle';
import Page from './pages/Page';
import Login from "./pages/Login";
import Register from "./pages/Register";



// Vježbe
import Posts from './components/vjezbe/Posts';
import Users from './components/vjezbe/Users';
import Recipes from './components/vjezbe/Recipes';


function App() {
  return (
    <BrowserRouter>
      <Navbar />
      
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/works" element={<Works />} />
        <Route path="/blog" element={<Blog />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/users" element={<Users />} />
        <Route path="/recipes" element={<Recipes />} />
        <Route path="/blog/:slug" element={<BlogSingle />} />
        <Route path="/placements" element={<Placements />} />
        <Route path="/placements/:id" element={<PlacementSingle />} />
        <Route path="/elements/:slug" element={<ElementArchive />} />
        <Route path="/posts" element={<Articles />} />
        <Route path="/articles/:id" element={<ArticleSingle />} />
        <Route path="/pages/:slug" element={<Page />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
      </Routes>

      <Footer />
    </BrowserRouter>
  );
}

export default App;