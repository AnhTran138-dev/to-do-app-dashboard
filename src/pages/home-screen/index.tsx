import "./home.css";
import hackathonGraphic from "@/assets/hackathon-graphic.svg";
import naverLogo from "@/assets/naver-logo.svg";
import { Link } from "react-router-dom";

const HomeScreen = () => {
  return (
    <div className="container">
      <div className="content">
        <img
          src={naverLogo}
          alt="NAVER Vietnam AI Hackathon"
          className="logo"
        />

        <div className="greeting">
          <h1 className="hello">Xin chào! 안녕하세요!</h1>
          <p className="subtitle">Welcome to NAVER Vietnam AI Hackathon</p>

          <Link to="/dashboard" className="start-button">
            Get Started
          </Link>
        </div>
      </div>

      <img 
        className="graphic" 
        src={hackathonGraphic} 
        alt="Hackathon Graphic Illustration" 
      />
    </div>
  );
};

export default HomeScreen;
