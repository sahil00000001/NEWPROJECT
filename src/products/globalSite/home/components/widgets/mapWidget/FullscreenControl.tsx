import { useEffect } from "react";
import { useMap } from "react-leaflet";
import { Control, DomUtil, DomEvent } from "leaflet";

const FullscreenControl = ({ onOpenDialog }: { onOpenDialog: () => void }) => {
  const map = useMap();

  useEffect(() => {
    const CustomControl = Control.extend({
      onAdd: function () {
        const container = DomUtil.create(
          "div",
          "leaflet-control leaflet-control-custom"
        );
        const button = DomUtil.create(
          "a",
          "leaflet-control-custom-button",
          container
        );

        button.innerHTML = `
        <svg fill="red" height="15px" width="15px" version="1.1" id="Capa_1" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 478.5 478.5" xml:space="preserve">
          <rect x="0" y="0" width="100%" height="100%" fill="white" />
          <g id="SVGRepo_bgCarrier" stroke-width="0"></g>
          <g id="SVGRepo_tracerCarrier" stroke-linecap="round" stroke-linejoin="round"></g>
          <g id="SVGRepo_iconCarrier">
            <g>
              <path d="M218.4,376.5c0,11.2,9.1,20.3,20.3,20.3h137.2c11.2,0,20.3-9.1,21.3-20.3V239.3c0-11.2-9.1-20.3-20.3-20.3 s-20.3,9.1-20.3,20.3v116.8H238.7C227.5,356.1,218.4,365.3,218.4,376.5z"></path>
              <path d="M101.5,259.6c10.2,0,19.3-9.1,19.3-20.3V122.5h117.9c11.2,0,20.3-9.1,20.3-20.3s-9.1-20.3-20.3-20.3H101.5 c-11.2,0-20.3,9.1-20.3,20.3v137.1C81.2,250.5,90.4,259.6,101.5,259.6z"></path>
            </g>
          </g>
        </svg>
        `;
        button.style.backgroundColor = "transparent";
        button.style.display = "flex";
        button.style.border = "none";
        button.style.alignItems = "center";
        button.style.justifyContent = "center";
        button.style.cursor = "pointer";
        button.href = "#";
        button.title = "Open Map in Dialog";

        DomEvent.addListener(button, "click", (e) => {
          DomEvent.stopPropagation(e);
          DomEvent.preventDefault(e);
          onOpenDialog();
        });

        container.style.position = "relative";
        container.style.bottom = "0px";
        container.style.right = "0px"; 
        container.style.margin = "0";
        container.style.padding = "0";

        return container;
      },
    });

    const customControl = new CustomControl({ position: "bottomright" });
    map.addControl(customControl);

    return () => {
      map.removeControl(customControl);
    };
  }, [map, onOpenDialog]);

  return null;
};

export default FullscreenControl;
