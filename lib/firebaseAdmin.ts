import {
    cert,
    getApps,
    initializeApp,
} from "firebase-admin/app";

import {
    getFirestore,
} from "firebase-admin/firestore";

import {
    getAuth,
} from "firebase-admin/auth";

function getFirebaseAdminApp() {
    const existingApp =
        getApps()[0];

    if (existingApp) {
        return existingApp;
    }

    const projectId =
        process.env.FIREBASE_ADMIN_PROJECT_ID;

    const clientEmail =
        process.env.FIREBASE_ADMIN_CLIENT_EMAIL;

    const privateKey =
        process.env.FIREBASE_ADMIN_PRIVATE_KEY
            ?.replace(
                /\\n/g,
                "\n"
            );

    if (
        !projectId ||
        !clientEmail ||
        !privateKey
    ) {
        throw new Error(
            "Missing Firebase Admin environment variables."
        );
    }

    return initializeApp({
        credential: cert({
            projectId,
            clientEmail,
            privateKey,
        }),
    });
}

export function getAdminDb() {
    return getFirestore(
        getFirebaseAdminApp()
    );
}

export function getAdminAuth() {
    return getAuth(
        getFirebaseAdminApp()
    );
}