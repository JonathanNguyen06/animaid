import {
    cert,
    getApps,
    initializeApp,
} from "firebase-admin/app";

import { getAuth } from "firebase-admin/auth";
import { getFirestore } from "firebase-admin/firestore";
import { getDatabase } from "firebase-admin/database";

const privateKey =
    process.env.FIREBASE_ADMIN_PRIVATE_KEY?.replace(
        /\\n/g,
        "\n"
    );

const adminApp =
    getApps().length > 0
        ? getApps()[0]
        : initializeApp({
            credential: cert({
                projectId:
                process.env.FIREBASE_ADMIN_PROJECT_ID,

                clientEmail:
                process.env.FIREBASE_ADMIN_CLIENT_EMAIL,

                privateKey,
            }),

            databaseURL:
            process.env.FIREBASE_ADMIN_DATABASE_URL,
        });

export const adminAuth =
    getAuth(adminApp);
