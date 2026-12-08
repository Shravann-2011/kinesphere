import deepakVideo from "@/assets/client-testimonial.mp4";
import parentVideo from "@/assets/client-testimonial-parent.mp4";
import deepakPoster from "@/assets/reviews/deepak-poster.jpg";
import parentPoster from "@/assets/reviews/parent-poster.jpg";
import deepakBubble from "@/assets/reviews/deepak-bubble.jpg";
import parentBubble from "@/assets/reviews/parent-bubble.jpg";
import deepakBubbleVideo from "@/assets/reviews/deepak-bubble.mp4";
import parentBubbleVideo from "@/assets/reviews/parent-bubble.mp4";

export type Story = {
  id: string;
  name: string;
  short: string;
  detail: string;
  video: string;
  poster: string;
  bubbleStill: string;
  bubbleVideo: string;
  /** Shown before the video starts. */
  pull: string;
  chapters: { title: string; start: number }[];
  /** What is said on screen, timed to the video (seconds). */
  /** `at` = when each word of `text` (split on spaces) is spoken. */
  cues: { start: number; end: number; text: string; at?: number[] }[];
  service: string;
  ctaLine: string;
  ctaLabel: string;
};

/* Captions are what is said in each video, word for word, with each word's
   spoken time (from a Whisper transcript with word timestamps). Only names
   the transcript misheard are fixed ("Canis Fair" → Kinesphere, "Faiz" →
   Fayz). Two stretches of the parent's video are left uncaptioned on purpose:
   the line naming the child's diagnosis, and an unclear line at 63–73 s. */
export const STORIES: Story[] = [
  {
    id: "deepak",
    name: "Deepak",
    short: "Deepak",
    detail: "Sports rehab · World Transplant Games",
    video: deepakVideo,
    poster: deepakPoster,
    bubbleStill: deepakBubble,
    bubbleVideo: deepakBubbleVideo,
    pull: "The sessions helped me recover and get back to full fitness, so that I could perform well in the games.",
    chapters: [
      { title: "A big thank-you", start: 0 },
      { title: "The comeback", start: 17.26 },
      { title: "The people", start: 38.76 },
      { title: "The community", start: 66.98 },
    ],
    cues: [
      {
        start: 0.0,
        end: 1.88,
        text: "Hi everyone, this is Deepak.",
        at: [0, 0.74, 1.28, 1.4, 1.52],
      },
      {
        start: 2.14,
        end: 6.84,
        text: "I want to congratulate everyone at Kinesphere Wellness for completing one incredible year.",
        at: [2.14, 2.24, 2.4, 2.54, 2.94, 3.38, 3.68, 4.12, 4.38, 5.2, 5.64, 5.94, 6.36],
      },
      {
        start: 7.96,
        end: 16.7,
        text: "This milestone would not have been possible without consistency and genuine care for people around everyone.",
        at: [
          7.96, 8.16, 8.66, 8.9, 9.06, 9.28, 9.4, 10.06, 11.16, 12.86, 13.22, 13.94, 14.26, 14.52,
          14.88, 15.64,
        ],
      },
      {
        start: 17.26,
        end: 22.28,
        text: "For me personally, Kinesphere Wellness has been more than a place for recovery.",
        at: [
          17.26, 17.46, 17.64, 18.36, 19.06, 19.32, 19.64, 19.92, 21.12, 21.34, 21.48, 21.66, 21.88,
        ],
      },
      {
        start: 22.72,
        end: 26.32,
        text: "It helped me during my preparation for World Transplant Games.",
        at: [22.72, 22.94, 23.2, 23.4, 23.64, 23.98, 24.86, 25.28, 25.5, 25.9],
      },
      {
        start: 26.78,
        end: 32.74,
        text: "I got injured and the session at Kinesphere Wellness helped me recover",
        at: [26.78, 27.34, 28.22, 28.62, 29.02, 30.48, 30.8, 31.02, 31.46, 31.76, 32.12, 32.36],
      },
      {
        start: 32.74,
        end: 37.74,
        text: "And get back to full fitness so that I could perform well in the games.",
        at: [
          32.74, 33.44, 33.66, 33.98, 34.32, 35.1, 35.46, 36, 36.18, 36.32, 36.44, 36.82, 37.08,
          37.28, 37.46,
        ],
      },
      {
        start: 38.76,
        end: 43.8,
        text: "I want to give a shout out to Ganesh who is the driving force behind this",
        at: [
          38.76, 38.88, 39.06, 39.16, 39.3, 39.46, 39.6, 39.88, 40.18, 40.82, 40.96, 41.08, 41.18,
          41.5, 41.8, 42.2,
        ],
      },
      {
        start: 43.8,
        end: 50.1,
        text: "And who has been involved in all the entire community as part of Kinesphere Wellness",
        at: [
          43.8, 44.76, 45.24, 45.42, 45.62, 46.48, 46.86, 47.1, 47.24, 47.48, 47.92, 48.96, 49.2,
          49.36, 49.8,
        ],
      },
      {
        start: 50.1,
        end: 55.28,
        text: "And also special thanks to Dr. Fayz who has been my physio",
        at: [50.1, 50.86, 51.18, 52.06, 52.32, 52.54, 52.84, 53.34, 54.2, 54.46, 54.66, 54.84],
      },
      {
        start: 55.28,
        end: 59.54,
        text: "Who helped me during all the recovery session, during all the strength session,",
        at: [
          55.28, 55.48, 55.76, 56.06, 56.94, 57.2, 57.34, 57.58, 58.38, 58.52, 58.78, 58.92, 59.1,
        ],
      },
      {
        start: 59.66,
        end: 60.8,
        text: "During all the training session.",
        at: [59.66, 59.8, 60.04, 60.18, 60.4],
      },
      {
        start: 62.0,
        end: 65.02,
        text: "So again special shout out to all the Kinesphere Wellness team.",
        at: [62, 62, 62.42, 62.94, 63.22, 63.48, 63.7, 63.9, 64.06, 64.44, 64.7],
      },
      {
        start: 65.24,
        end: 70.64,
        text: "You guys rock. You have become an incredible part especially for Running Ninja community",
        at: [
          65.24, 65.24, 65.66, 66.98, 67.34, 67.54, 67.78, 67.94, 68.26, 68.86, 69.4, 69.74, 69.96,
          70.18,
        ],
      },
      {
        start: 70.64,
        end: 76.22,
        text: "When all these running athletes they keep getting injured and the only place they come to is",
        at: [
          70.64, 70.98, 71.24, 71.48, 72.26, 72.58, 72.98, 73.24, 73.62, 74, 74.34, 75.02, 75.22,
          75.54, 75.72, 75.92, 76.08,
        ],
      },
      {
        start: 76.22,
        end: 79.66,
        text: "Kinesphere Wellness. You guys have a long journey to go.",
        at: [76.22, 76.66, 77.68, 78.06, 78.3, 78.5, 78.6, 78.84, 79.16, 79.42],
      },
      {
        start: 80.1,
        end: 84.42,
        text: "So keep shining and keep taking care of everyone around you. Thank you.",
        at: [80.1, 80.38, 80.9, 81.26, 82.06, 82.3, 82.56, 82.8, 83.02, 83.38, 83.7, 84.2],
      },
    ],
    service: "Sports Physiotherapy",
    ctaLine: "Injured in the middle of training?",
    ctaLabel: "Book sports physio",
  },
  {
    id: "meher",
    name: "Meher's parent",
    short: "Meher's parent",
    detail: "Paediatric physiotherapy",
    video: parentVideo,
    poster: parentPoster,
    bubbleStill: parentBubble,
    bubbleVideo: parentBubbleVideo,
    pull: "What I noticed is that she started understanding her body more.",
    chapters: [
      { title: "Finding the right fit", start: 0 },
      { title: "The sessions", start: 73.14 },
      { title: "The change", start: 112.72 },
    ],
    cues: [
      {
        start: 0.0,
        end: 3.02,
        text: "Every recovery has a story, and this is Meher's,",
        at: [0, 0.3, 0.74, 1.24, 1.4, 2.08, 2.12, 2.28, 2.42],
      },
      {
        start: 3.08,
        end: 7.64,
        text: "A journey of courage, patience, and hope, as she takes a step forward with Kinesphere.",
        at: [3.08, 3.2, 3.46, 3.8, 4.54, 5.2, 5.28, 5.62, 5.72, 5.84, 6.06, 6.26, 6.4, 6.84, 7.08],
      },
      {
        start: 16.2,
        end: 21.54,
        text: "And then most important is the patient needs to connect well with the physiotherapist,",
        at: [
          16.2, 16.28, 16.5, 17.08, 17.52, 17.84, 18.1, 18.32, 18.58, 18.8, 19.12, 19.54, 20.22,
          20.54,
        ],
      },
      {
        start: 21.66,
        end: 25.72,
        text: "And of course, it's a physiotherapist's job to build up that connection,",
        at: [21.66, 21.72, 22.34, 22.66, 22.84, 22.92, 23.86, 24.02, 24.3, 24.94, 25.1, 25.26],
      },
      {
        start: 26.08,
        end: 27.72,
        text: "And which did a really good job.",
        at: [26.08, 26.12, 26.4, 26.64, 26.76, 27.22, 27.42],
      },
      {
        start: 27.72,
        end: 36.6,
        text: "So I think for every parent, I would just advise that understand what your child needs,",
        at: [
          27.72, 27.94, 28.1, 28.28, 28.94, 29.32, 30.12, 30.34, 30.6, 31.68, 32.94, 33.66, 34.52,
          35.42, 35.74, 36.26,
        ],
      },
      {
        start: 36.84,
        end: 40.02,
        text: "And don't do physiotherapy for the sake of doing it.",
        at: [36.84, 37.06, 37.74, 37.9, 38.44, 39.04, 39.18, 39.44, 39.6, 39.8],
      },
      {
        start: 40.1,
        end: 43.4,
        text: "Try to find somebody who can connect and bring out the results,",
        at: [40.1, 40.26, 40.46, 40.72, 41.16, 41.32, 41.52, 42.04, 42.4, 42.7, 42.86, 43.02],
      },
      {
        start: 43.56,
        end: 48.88,
        text: "Because making your child stand or balance or walk and all those stuff,",
        at: [
          43.56, 43.8, 44.4, 45.18, 45.46, 45.92, 46.3, 46.68, 47.12, 47.52, 47.94, 48.46, 48.62,
        ],
      },
      {
        start: 48.98,
        end: 50.06,
        text: "That should not be the aim.",
        at: [48.98, 49.16, 49.32, 49.52, 49.7, 49.82],
      },
      {
        start: 50.18,
        end: 53.16,
        text: "The aim should be that the journey should go smoothly.",
        at: [50.18, 50.22, 50.44, 50.6, 50.78, 50.98, 51.14, 51.64, 52.1, 52.4],
      },
      {
        start: 53.46,
        end: 55.88,
        text: "I mean, of course, your child will cry, you know?",
        at: [53.46, 53.5, 53.72, 53.92, 54.22, 54.28, 54.54, 54.8, 55.58, 55.72],
      },
      {
        start: 55.88,
        end: 60.28,
        text: "No, every day is not the same, but the crying should not be to an extent",
        at: [
          55.88, 56.38, 56.58, 56.74, 56.82, 56.98, 57.2, 57.7, 58.1, 58.3, 58.62, 58.88, 59.14,
          59.54, 59.86, 59.98,
        ],
      },
      {
        start: 60.28,
        end: 62.76,
        text: "That a child don't enjoy that.",
        at: [60.28, 60.8, 61.16, 61.74, 62.02, 62.48],
      },
      {
        start: 73.14,
        end: 75.48,
        text: "What happened next? Let's find out in part two.",
        at: [73.14, 73.24, 73.52, 74.18, 74.36, 74.54, 74.78, 74.96, 75.14],
      },
      {
        start: 75.84,
        end: 79.32,
        text: "Let's take a closer look at her experience, the challenges along the way,",
        at: [75.84, 76.06, 76.2, 76.34, 76.58, 76.82, 77, 77.14, 78.04, 78.14, 78.52, 78.88, 79.06],
      },
      {
        start: 79.44,
        end: 81.48,
        text: "And the journey that continues with Kinesphere.",
        at: [79.44, 79.6, 79.7, 79.98, 80.2, 80.68, 80.94],
      },
      {
        start: 81.48,
        end: 86.16,
        text: "Oh, it's amazing beyond words, actually, I would say,",
        at: [81.48, 82.28, 82.54, 83.1, 84.02, 85.34, 85.7, 85.78, 85.94],
      },
      {
        start: 86.28,
        end: 89.76,
        text: "Because he loved to connect with his patient first,",
        at: [86.28, 86.52, 87.08, 87.84, 88.14, 88.6, 88.86, 89.06, 89.46],
      },
      {
        start: 90.0,
        end: 95.72,
        text: "And then understanding what potential that patient has, and then what she can do further.",
        at: [
          90, 90.22, 90.52, 91.28, 91.94, 92.44, 92.74, 93.12, 93.82, 94.02, 94.18, 94.62, 94.96,
          95.2, 95.38,
        ],
      },
      {
        start: 96.08,
        end: 101.26,
        text: "So I think that was amazing, the way he was trying to observe everything",
        at: [
          96.08, 96.28, 96.84, 97.06, 97.36, 97.84, 98.94, 99.04, 99.3, 99.72, 99.9, 100.18, 100.38,
          100.68,
        ],
      },
      {
        start: 101.26,
        end: 107.04,
        text: "In the beginning, and then trying to build up stamina and bringing out a result",
        at: [
          101.26, 101.56, 101.68, 102.22, 102.36, 102.56, 103.26, 103.52, 104.12, 104.32, 104.82,
          105.44, 105.86, 106.24, 106.62,
        ],
      },
      {
        start: 107.04,
        end: 107.86,
        text: "That was the aim.",
        at: [107.04, 107.3, 107.48, 107.66],
      },
      {
        start: 108.16,
        end: 109.26,
        text: "Yeah, it was very nice.",
        at: [108.16, 108.28, 108.38, 108.6, 108.96],
      },
      {
        start: 109.48,
        end: 112.32,
        text: "Thank you. Join us for the final chapter of her journey.",
        at: [109.48, 109.6, 109.8, 110.28, 110.5, 110.68, 110.8, 111.12, 111.52, 111.78, 111.92],
      },
      {
        start: 112.72,
        end: 116.0,
        text: "Welcome to the final chapter of Meher's journey with Kinesphere.",
        at: [112.72, 113.02, 113.3, 113.42, 113.66, 114.08, 114.4, 114.84, 115.18, 115.42],
      },
      {
        start: 116.22,
        end: 119.96,
        text: "Being parent, it's hard to understand, but when you slowly,",
        at: [116.22, 116.4, 117.06, 117.2, 117.52, 117.86, 118.88, 119.14, 119.38, 119.58],
      },
      {
        start: 120.08,
        end: 124.76,
        text: "Every day, see how the process work, and then you realize,",
        at: [120.08, 120.38, 120.76, 121.04, 121.66, 121.82, 122.14, 122.78, 123.14, 124.1, 124.36],
      },
      {
        start: 124.98,
        end: 129.38,
        text: "Yes, it's not a 28-day job, you can't just fix it,",
        at: [124.98, 125.46, 126.02, 126.18, 126.3, 127.16, 127.9, 128.2, 128.52, 128.66, 129.06],
      },
      {
        start: 129.4,
        end: 131.32,
        text: "Basically, like three months, six months.",
        at: [129.4, 130.02, 130.18, 130.42, 130.92, 131.1],
      },
      {
        start: 131.72,
        end: 136.32,
        text: "Yes, short term goals need to be there so that you can work accordingly.",
        at: [
          131.72, 132.14, 132.22, 132.4, 132.74, 133.12, 133.36, 133.46, 133.7, 133.9, 134.06,
          134.18, 134.4, 135.24,
        ],
      },
      {
        start: 137.08,
        end: 141.18,
        text: "What I noticed is that she started understanding her body more,",
        at: [137.08, 137.64, 137.9, 138.24, 138.62, 138.72, 139.54, 139.86, 140.32, 140.54, 140.82],
      },
      {
        start: 142.28,
        end: 145.26,
        text: "And that little balancing is coming along",
        at: [142.28, 142.84, 143.08, 143.3, 143.78, 144.24, 144.68],
      },
      {
        start: 146.16,
        end: 153.82,
        text: "In a way that for 20, 30 seconds, I can see her sitting by herself,",
        at: [
          146.16, 146.72, 146.86, 147.02, 147.38, 148.92, 149.52, 149.8, 150.28, 150.34, 150.62,
          152.46, 152.68, 153.24, 153.5,
        ],
      },
      {
        start: 154.2,
        end: 159.02,
        text: "And top of that, the moment she knows this is a physiotherapy session,",
        at: [
          154.2, 154.54, 155.76, 156, 156.44, 156.68, 156.94, 157.26, 157.78, 158.04, 158.14,
          158.26, 158.64,
        ],
      },
      {
        start: 159.02,
        end: 160.72,
        text: "She's not upset about it.",
        at: [159.02, 159.38, 159.64, 160.1, 160.44],
      },
      {
        start: 160.88,
        end: 162.28,
        text: "That's the best part, right?",
        at: [160.88, 161.28, 161.44, 161.74, 162.12],
      },
      {
        start: 162.78,
        end: 164.92,
        text: "And this is what we are taking away with us,",
        at: [162.78, 162.98, 163.34, 163.46, 163.62, 163.74, 163.82, 164.04, 164.42, 164.7],
      },
      {
        start: 164.92,
        end: 170.06,
        text: "That she will be happy in her physiotherapy sessions in the future,",
        at: [
          164.92, 165.38, 166.7, 166.88, 167.18, 167.72, 168.34, 168.48, 168.9, 169.38, 169.7,
          169.78,
        ],
      },
      {
        start: 170.54,
        end: 172.2,
        text: "Rather than being scared about that.",
        at: [170.54, 170.76, 171.02, 171.16, 171.54, 171.86],
      },
      {
        start: 172.82,
        end: 175.0,
        text: "Yes, definitely. Yeah, thanks for all this.",
        at: [172.82, 173.24, 174.16, 174.22, 174.48, 174.7, 174.86],
      },
      {
        start: 175.32,
        end: 176.16,
        text: "Thank you so much.",
        at: [175.32, 175.52, 175.68, 175.82],
      },
    ],
    service: "Pediatric Physiotherapy",
    ctaLine: "Gentle, play-based care for your child.",
    ctaLabel: "Book paediatric physio",
  },
];
