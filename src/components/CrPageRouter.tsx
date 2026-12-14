import { useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router";

export default function CrPageRouter() {
  const navigate = useNavigate();
  const { pathname } = useLocation();

  // Page Visibility Join, best keep on always high and no pulse!
  const [join50, setJoin50] = useState(false);
  const [join51, setJoin51] = useState(false);
  const [join52, setJoin52] = useState(false);

  useEffect(() => {
    const startPageSubscribe = window.CrComLib.subscribeState(
      "boolean",
      "50",
      (value: boolean) => setJoin50(value),
    );
    const navigate1Subscribe = window.CrComLib.subscribeState(
      "boolean",
      "51",
      (value: boolean) => setJoin51(value),
    );
    const navigate2Subscribe = window.CrComLib.subscribeState(
      "boolean",
      "52",
      (value: boolean) => setJoin52(value),
    );

    if (join50 && pathname != "/") navigate("/");
    if (join51 && pathname != "/main") navigate("/main");
    if (join52 && pathname != "/main/audio") navigate("/main/audio");

    return () => {
      window.CrComLib.unsubscribeState("boolean", "50", startPageSubscribe);
      window.CrComLib.unsubscribeState("boolean", "51", navigate1Subscribe);
      window.CrComLib.unsubscribeState("boolean", "52", navigate2Subscribe);
    };
  });

  return <></>;
}
