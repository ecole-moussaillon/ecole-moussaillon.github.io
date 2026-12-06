// Tailles d'écran du banc d'essai : [largeur, hauteur, mobile ?]
// iPad et tablettes : build.sh fixe la mise en page à 560 px de large ; grand écran : fitTablet() applique scale(UIZ).
export const VIEWS = {
  'tel-320': [320, 568, true], 'tel-360': [360, 640, true], 'tel-375': [375, 667, true], 'tel-390': [390, 844, true], 'tel-412': [412, 915, true],
  'ipad': [768, 1024, true], 'ipad-pro': [1024, 1366, true], 'pliable-carre': [800, 760, true], 'tablette-paysage': [1280, 800, true],
  'ordi-1280': [1280, 720, false], 'ordi-1920': [1920, 1080, false], 'ordi-2560': [2560, 1440, false],
};
