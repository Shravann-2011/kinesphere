/* Real Kinesphere photos per service. The homepage card and the service page
   use the same photo, so opening a card feels like the card growing into the page. */
import sports from "@/assets/photos/svc-sports.jpg";
import ortho from "@/assets/photos/svc-ortho.jpg";
import geriatric from "@/assets/photos/svc-geriatric.jpg";
import neuro from "@/assets/photos/svc-neuro1.jpg";
import womens from "@/assets/photos/svc-womens.jpg";
import pediatric from "@/assets/photos/svc-pediatric.jpg";
import sportSpecific from "@/assets/photos/svc-sportsspecific.jpg";
import strength from "@/assets/photos/svc-strength.jpg";
import lifestyle from "@/assets/photos/svc-lifestyle.jpg";

export type ServicePhoto = {
  src: string;
  alt: string;
  position?: string;
  /** Portrait photo: the service page shows it upright, flanked by `tags`. */
  portrait?: boolean;
  tags?: string[];
  /** Show the whole photo on the service page (3:2 frame) instead of the wide crop. */
  full?: boolean;
};

/* Client's updated photos are in for womens, ortho and lifestyle (Drive
   "Updated images", Nov 2026). Still awaiting pediatric (photos + video).
   Swap the file under src/assets/photos and the card + service hero both update. */
export const servicePhotos: Record<string, ServicePhoto> = {
  sports: { src: sports, alt: "Physio assessing an athlete's knee at Kinesphere", position: "50% 45%" },
  ortho: { src: ortho, alt: "Physio mobilising a patient's knee on the treatment table", position: "50% 40%" },
  geriatric: { src: geriatric, alt: "Physio guiding an older patient through parallel-bar walking" },
  neuro: { src: neuro, alt: "Gait training on the parallel bars with a Kinesphere physio" },
  womens: { src: womens, alt: "Physio guiding a core and balance exercise on the mat", position: "50% 45%" },
  pediatric: {
    src: pediatric,
    alt: "Physio working with a child on the play mat",
    position: "50% 55%",
    full: true,
  },
  "sport-specific": { src: sportSpecific, alt: "Athlete running an agility drill on turf with a coach" },
  strength: { src: strength, alt: "Kinesphere physio coaching a client through a weighted sled push on the turf", position: "50% 40%" },
  lifestyle: {
    src: lifestyle,
    alt: "Physio measuring a client's movement on a marked floor mat",
    position: "50% 35%",
    portrait: true,
    tags: ["Squat", "Hinge", "Push", "Pull", "Rotate", "Balance"],
  },
};
