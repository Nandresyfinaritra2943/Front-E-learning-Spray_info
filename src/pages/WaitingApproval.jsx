import React from "react";

function WaitingApproval() {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-yellow-50">
      <div className="bg-white shadow-xl p-10 rounded-xl text-center">
        <h1 className="text-3xl font-bold text-yellow-600 mb-4">
          Compte en attente de validation
        </h1>
        <p className="text-gray-700 text-lg">
          Votre compte doit d’abord être approuvé par un administrateur.
          <br />
          Vous recevrez une notification dès que ce sera fait.
        </p>
      </div>
    </div>
  );
}

export default WaitingApproval;
