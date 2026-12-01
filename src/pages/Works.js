import Work from "../components/Work";
import Seo from "../components/Seo";

function Works(){
    return(
      <div class="featured-works">
        <Seo
          title="Works"
          description="Explore Astropersonality projects connecting astrology, psychology, and personal insight."
        />
        <div class="container">
          <h1>Work</h1>
        
            <Work title="Project 1" />
            <Work title="Project 2" />
            <Work title="Project 3" />
            <Work title="Project 4" />
            <Work title="Project 5" />

        </div>
      </div>
    )

}

export default Works;