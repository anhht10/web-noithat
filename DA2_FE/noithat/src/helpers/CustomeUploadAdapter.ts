import Clound from '~/services/Clound';

export default class CustomUploadAdapter {
    private loader: any;
    constructor(loader: any) {
        this.loader = loader;
    }

    upload = () => {
        return this.loader.file.then(async (file: any) => {
            const formData = new FormData();
            formData.append('file', file);
            formData.append('upload_preset', 'da2-web');
            console.log('file', file);

            const imageUpload = await Clound.uploadImage(formData);

            if (imageUpload?.secure_url) {
                console.log('img', imageUpload);
                return {
                    default: imageUpload.secure_url,
                };
            }
        });
    };
    // upload() {
    //     return new Promise((resolve, reject) => {
    //       const data = new FormData();

    //       this.loader.file
    //         .then((file: any) => {
    //             data.append('file', file);
    //             data.append('upload_preset', 'da2-web');
    //           return fetch(`https://api.cloudinary.com/v1_1/${import.meta.env.VITE_CLOUNDNAME}/image/upload`, {
    //             method: 'POST',
    //             body: data,
    //           });
    //         })
    //         .then((response: any) => response.json())
    //         .then((result: any) => {
    //           if (result.secure_url) {
    //             resolve({
    //               default: result.secure_url
    //             });
    //           } else {
    //             reject('Upload failed');
    //           }
    //         })
    //         .catch((error: any) => {
    //           reject(error);
    //         });
    //     });
    //   }
}
