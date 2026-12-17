export default {
 output:'standalone',
 experimental:{cpus:1},
 async rewrites() {
   return {
     fallback: [{
       source: '/assets/:folder(images|icons)/:name(.+)\\.:extension(png|jpe?g|avif|svg)',
       destination: '/assets/:folder/:name.webp',
     }],
   };
 },
};
