import React from "react";

function UserDetails(){
    return(
        <div className="tooltip [--placement:bottom-start] sm:[--placement:right]">
  <div className="tooltip-toggle">
    <div className="bg-base-100 shadow-base-300/20 flex items-center gap-3 rounded-lg p-2 shadow-sm hover:cursor-pointer" >
      <img src="https://cdn.flyonui.com/fy-assets/avatar/avatar-10.png" alt="Sophia" className="size-8 rounded-full object-cover" />
      <div className="flex flex-col items-start pe-4">
        <span className="text-base-content font-medium">Sophia Aldrin</span>
        <span className="text-base-content/80 -mt-1 text-xs">@sophia23</span>
      </div>
    </div>
    <div className="tooltip-content tooltip-shown:opacity-100 tooltip-shown:visible" role="popover">
      <div className="tooltip-body bg-base-100 text-base-content/80 w-80 rounded-lg p-4 text-start">
        <div className="mb-4 flex items-start justify-between">
          <img src="https://cdn.flyonui.com/fy-assets/avatar/avatar-10.png" alt="Sophia" className="size-12 rounded-full object-cover" />
          <button className="btn btn-primary btn-sm">Follow</button>
        </div>
        <div className="flex flex-col">
          <div className="text-base-content text-lg font-medium">Sophia Aldrin</div>
          <div className="-mt-1 text-xs">@sophia23</div>
          <p className="mt-4">
            Lead Software Architect.
            <br/>
            <a href="#" className="link link-primary link-animated text-sm">ABC Technologies</a>
          </p>
          <div className="mt-4 space-y-2">
            <div className="flex items-center gap-1.5">
              <span className="icon-[tabler--mail] size-4"></span>
              sophia23@gmail.com
            </div>
            <div className="flex items-center gap-1.5">
              <span className="icon-[tabler--phone] size-4"></span>+(101) 123-456-7891
            </div>
            <div className="flex items-center gap-1.5">
              <span className="icon-[tabler--map-pin] size-4"></span>
              Ontario, Canada
            </div>
          </div>
          <div className="divider my-4"></div>
          <div className="text-sm flex items-center gap-3">
            <div>
              <span className="text-base-content me-1 font-medium">478</span>
              Following
            </div>
            <div>
              <span className="text-base-content me-1 font-medium">1,984</span>
              Followers
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</div>
    )
}

export default UserDetails;