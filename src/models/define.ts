import mongoose from "mongoose";

/**
 * Call before registering a model. In development the running `next dev` keeps old models in memory across
 * code changes, and Mongoose then silently drops fields added to a schema since the server started (a save says
 * "saved" but the new field is missing). Outside production this removes the stale model so it is rebuilt.
 */
export function freshModelInDev(name: string) {
  if (process.env.NODE_ENV !== "production" && mongoose.models[name]) mongoose.deleteModel(name);
}
