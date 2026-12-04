import {
    NextRequest,
    NextResponse,
} from "next/server";

import {
    getAdminAuth,
} from "@/lib/firebaseAdmin";

export async function GET(
    request: NextRequest
) {
    try {
        const authorization =
            request.headers.get(
                "authorization"
            );

        if (
            !authorization?.startsWith(
                "Bearer "
            )
        ) {
            return NextResponse.json(
                {
                    error:
                        "Unauthorized",
                },
                {
                    status: 401,
                }
            );
        }

        const token =
            authorization.replace(
                "Bearer ",
                ""
            );

        /*
         * Firebase Admin is initialized here,
         * when the API endpoint is actually called,
         * instead of when Next imports the module.
         */
        const adminAuth =
            getAdminAuth();

        const decodedToken =
            await adminAuth.verifyIdToken(
                token
            );

        if (
            decodedToken.uid !==
            process.env.ADMIN_UID
        ) {
            return NextResponse.json(
                {
                    error:
                        "Forbidden",
                },
                {
                    status: 403,
                }
            );
        }

        let userCount = 0;
        let newUsers24h = 0;
        let newUsers7d = 0;
        let verifiedUsers = 0;
        let disabledUsers = 0;

        let pageToken:
            | string
            | undefined;

        const now =
            Date.now();

        const oneDayAgo =
            now -
            24 *
            60 *
            60 *
            1000;

        const sevenDaysAgo =
            now -
            7 *
            24 *
            60 *
            60 *
            1000;

        do {
            const result =
                await adminAuth.listUsers(
                    1000,
                    pageToken
                );

            for (
                const user of result.users
                ) {
                userCount++;

                if (
                    user.emailVerified
                ) {
                    verifiedUsers++;
                }

                if (user.disabled) {
                    disabledUsers++;
                }

                const createdAt =
                    new Date(
                        user.metadata
                            .creationTime
                    ).getTime();

                if (
                    createdAt >=
                    oneDayAgo
                ) {
                    newUsers24h++;
                }

                if (
                    createdAt >=
                    sevenDaysAgo
                ) {
                    newUsers7d++;
                }
            }

            pageToken =
                result.pageToken;
        } while (pageToken);

        return NextResponse.json({
            userCount,
            newUsers24h,
            newUsers7d,
            verifiedUsers,
            disabledUsers,
        });
    } catch (error) {
        console.error(
            "Failed to get user count:",
            error
        );

        return NextResponse.json(
            {
                error:
                    "Failed to get user count",
            },
            {
                status: 500,
            }
        );
    }
}