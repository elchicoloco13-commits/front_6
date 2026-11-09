import { Facebook, Instagram, Twitter, Linkedin } from 'react-bootstrap-icons';
import { Link } from 'react-router-dom';


function Footer() {


    return (
        <div class="footer">
            <div class="container">
            <p>
                <Link to="/pages/privacy-policy">Privacy Policy</Link>
                <Link to="/pages/cookie-policy">Cookie Policy</Link>
                <a href="https://facebook.com" target="_blank" rel="noreferrer" ><Facebook /></a>
                <a href="https://instagram.com" target="_blank" rel="noreferrer"><Instagram /></a>
                <a href="https://twitter.com" target="_blank" rel="noreferrer"><Twitter /></a>
                <a href="https://linkedin.com" target="_blank" rel="noreferrer"><Linkedin /></a>
            </p>
            <p>
                Copyright ©2020 All rights reserved 
            </p>
            </div>
        </div>
    )
}

export default Footer;