import amyTon from "@/assets/testimonials/amy-ton.png";
import noelArtiles from "@/assets/testimonials/noel-artiles.png";
import franklinHorn from "@/assets/testimonials/franklin-horn.png";
import michaelChiong from "@/assets/testimonials/michael-chiong.png";
import davidESims from "@/assets/testimonials/david-e-sims.png";
import johnJones from "@/assets/testimonials/john-jones.png";
import robStone from "@/assets/testimonials/rob-stone.png";
import johnCheng from "@/assets/testimonials/john-cheng.png";
import rachelTan from "@/assets/testimonials/rachel-tan.png";

export interface Testimonial {
  id: string;
  name: string;
  /** Portrait. People without one get a monogram. */
  avatar?: string;
  quote: string;
}

// Copy and portraits come from the WJY Studios site (Services page testimonials).
// Rob Stone's quote is shortened to six of its original sentences, word for word.
export const testimonials: Testimonial[] = [
  {
    id: "amy-ton",
    name: "Amy Ton",
    avatar: amyTon,
    quote:
      "Won is one of those teachers who can change your life--if you let him. He changed mine. In my four weeks of working directly with won, I've grown more as a designer than I have the past year and I owe a lot of my progress to him. Here’s why: brutally honest constructive feedback and high expectations. As a new designer, his critique sessions were invaluable to me. Won is going to tell you exactly why your design could use more work. He's not going to tell you it's good when it's not. But when he does, you know you really NAILED it--it's gonna feel like the best compliment you ever received and it means so much more coming from Won.",
  },
  {
    id: "noel-artiles",
    name: "Noel Artiles",
    avatar: noelArtiles,
    quote:
      "Since I've known Won You he's always been at the cutting edge of everything digital. I consider him a rare digital breed, as he possesses creative and technical skills all in one package. He has great design skills and a very detail oriented eye especially when it comes to motion. Combine that with expert level technological development skills and you get Won You. He has excellent communication skills and he is passionate about his work, he also will not settle for anything but perfection, a characteristic which I admire and see eye to eye with. If your looking to push the envelope with your digital project or team Won You is a must. I highly recommend him.",
  },
  {
    id: "franklin-horn",
    name: "Franklin Horn",
    avatar: franklinHorn,
    quote:
      "Won is a tremendous design thought leader. During our time working together, he consistently demonstrated a strong understanding of user-centric design principles and a passion for creating intuitive, engaging experiences for users. I was impressed with his sharp skills at every step of the design process, from initial conception to experiment launch. We were able to quickly align on the context, strategy, and tactics for improving the user experience. He's passionate and eager to take on new challenges, and at points when I was personally bottle necked he continued moving forward with design iterations. I highly recommend speaking and thinking with Won on your next user experience adventure.",
  },
  {
    id: "michael-chiong",
    name: "Michael Chiong",
    avatar: michaelChiong,
    quote:
      "Won is an incredibly talented creative, and I have had the privilege of witnessing his growth as a design leader over the years. Although I have never actually witnessed his self-professed streetball skills, I have seen a very detailed UX savant create award-winning work through his partnership on projects. What I love most about working with Won, is his discipline, calibrated cadence in delivering work, and his level of excellence when that work goes live. His support has been essential to the success of the teams I have led, and I definitely recommend him first to my network.",
  },
  {
    id: "david-e-sims",
    name: "David E Sims",
    avatar: davidESims,
    quote:
      "Won is not only one of the greatest Design leaders in the world, but he is also one of the most important people to learn from. I wouldn’t be where I am today without having him as my mentor.",
  },
  {
    id: "john-jones",
    name: "John Jones",
    avatar: johnJones,
    quote:
      "Won is one of the most talented and capable designers that I have had the pleasure to work with. He has an acute eye for detail, and a thorough understanding of design trends and styles. In addition to outstanding design skills, Won has the ability to take a vision and turn it into a user-friendly and aesthetically pleasing digital experience. It is very rare to find the talent and ability that Won possesses, as well as the attitude and confidence that he emanates as he works through projects.",
  },
  {
    id: "rob-stone",
    name: "Rob Stone",
    avatar: robStone,
    quote:
      "Won You has been a prominent mentor for me as both an instructor and manager. Won has the very rare ability to see products at both the micro and macro level. He understands every detail and worked with our team to isolate those pieces that could be improved for maximum impact. Won’s critiques are pointed and actionable, giving the designers he works with the opportunity to improve their process and skills while also improving the overall quality of work. My continued success as an experience designer is due in large part to learning from and working alongside Won. I can not recommend Won enough as a designer, leader, and mentor.",
  },
  {
    id: "john-cheng",
    name: "John Cheng",
    avatar: johnCheng,
    quote:
      "I’ve never had a manager quite like Won. His ability to understand design, technology, and business holistically is rare, and helps him lead teams and design products that push the entire company forward. With a high bar for excellence, he mentored me from someone who was relatively new in the field to being able to think strategically about design beyond what I thought was possible. During my time working under him, he not only had a deep understanding of the customer, but also an incredible clarity about strategic vision and the next 10 steps it would take to get the whole team there. This always pushed me to do my best and most creative work. He’s been a critical part of my career, and he would be a critical contributor and leader in ANY organization he is a part of. I cannot recommend him highly enough.",
  },
  {
    id: "rachel-tan",
    name: "Rachel Tan",
    avatar: rachelTan,
    quote:
      "Won is a dedicated mentor who encourages quality and thoughtful design. He distills his experience with clear communication, always taking the time to show examples of design concepts. Any question related to understanding the developer side of things is always answered. Thank you Won!",
  },
];
