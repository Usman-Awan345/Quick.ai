// =================Middleware to check Id and Premium Plan==============
import { clerkClient } from "@clerk/express";

export const auth = async (req, res, next) => {
  try {
    // ⚠️ Clerk ne ab `req.auth` ko function bana diya hai
    const { userId } = req.auth();

    if (!userId) {
      return res.status(401).json({ success: false, message: "Unauthorized" });
    }

    // Default values
    let plan = "free";
    let free_usage = 0;

    const user = await clerkClient.users.getUser(userId);

    if (user.privateMetadata?.free_usage) {
      free_usage = user.privateMetadata.free_usage;
    }

    // ✅ Check both publicMetadata & privateMetadata for plan
    const hasPremiumPlan =
      user.publicMetadata?.plan?.toLowerCase() === "premium" ||
      user.privateMetadata?.plan?.toLowerCase() === "premium";

    if (hasPremiumPlan) {
      plan = "premium";
    }

    // Attach to req for controllers
    req.userId = userId;
    req.plan = plan;
    req.free_usage = free_usage;

    next();
  } catch (error) {
    console.error("Auth error:", error.message);
    res.status(500).json({ success: false, message: error.message });
  }
};
