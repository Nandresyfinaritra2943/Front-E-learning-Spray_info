import React, { useEffect, useState } from "react";
import AdminListPaiements from "./AdminListPaiements";
import Inscriptions from "./AdminInscriptions";


function Listes() {
    return(
      <>
        <AdminListPaiements />
        <Inscriptions />
      </>
  )

}
export default Listes;