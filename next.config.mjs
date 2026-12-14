const origin=process.env.API_ORIGIN||'http://127.0.0.1:4000';
export default {
 experimental:{cpus:1},
 async rewrites(){return [{source:'/api/v1/:path*',destination:origin+'/api/v1/:path*'}];}
};
