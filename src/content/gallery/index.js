import theBestRoom from "./the-best-room.js";
import canningInOctagonalKitchen from "./canning-in-octagonal-kitchen.js";
import teenGirlsRoom from "./teen-girls-room.js";
import executiveHomeOffice from "./executive-home-office.js";
import comfyFamilyRoom from "./comfy-family-room.js";
import traditionalSwagAndJabot from "./traditional-swag-and-jabot.js";
import elegantDiningRoom from "./elegant-dining-room.js";
import cuteNursery from "./cute-nursery.js";
import stunningMasterBedroom from "./stunning-master-bedroom.js";
import masterBathroom from "./master-bathroom.js";
import embroideredTaffeta from "./embroidered-taffeta.js";
import blackoutRollerBlinds from "./blackout-roller-blinds.js";
import luxuryKitchen from "./luxury-kitchen.js";
import kitchenWithHeart from "./kitchen-with-heart.js";
import blackoutBlindsInMasterBedroom from "./blackout-blinds-in-master-bedroom.js";
import smartSheerWeaveBlinds from "./smart-sheer-weave-blinds.js";
import readingRoom from "./reading-room.js";
import shapedRodPocketValance from "./shaped-rod-pocket-valance.js";
import dressingRoom from "./dressing-room.js";
import smartMotorizedBlinds from "./smart-motorized-blinds.js";
import cozyDownstairsDen from "./cozy-downstairs-den.js";
import kitchenPantry from "./kitchen-pantry.js";
import modernLivingRoom from "./modern-living-room.js";
import homeOffice from "./home-office.js";

export const projects = [
  theBestRoom,
  canningInOctagonalKitchen,
  teenGirlsRoom,
  executiveHomeOffice,
  comfyFamilyRoom,
  traditionalSwagAndJabot,
  elegantDiningRoom,
  cuteNursery,
  stunningMasterBedroom,
  masterBathroom,
  embroideredTaffeta,
  blackoutRollerBlinds,
  luxuryKitchen,
  kitchenWithHeart,
  blackoutBlindsInMasterBedroom,
  smartSheerWeaveBlinds,
  readingRoom,
  shapedRodPocketValance,
  dressingRoom,
  smartMotorizedBlinds,
  cozyDownstairsDen,
  kitchenPantry,
  modernLivingRoom,
  homeOffice,
].sort((a, b) => a.priority - b.priority)
  .map(project => ({ ...project, path: "/gallery/room/" + project.slug }));
