import mongoose from "mongoose";

const getMongoStatus = () => {
  const state = mongoose.connection.readyState;

  // 0 = disconnected, 1 = connected, 2 = connecting, 3 = disconnecting
  switch (state) {
    case 1:
      return { status: "connected", ready: true };
    case 2:
      return { status: "connecting", ready: false };
    case 3:
      return { status: "disconnecting", ready: false };
    case 0:
    default:
      return { status: "disconnected", ready: false };
  }
};

export const healthService = {
  async getReadiness() {
    const mongo = getMongoStatus();

    return {
      ready: mongo.ready,
      services: {
        mongo
      }
    };
  }
};

