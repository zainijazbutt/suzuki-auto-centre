"use client";
import { useState } from "react";
import { Icon } from "./storefront";
import { makes, models } from "@/lib/catalog";

export function VehicleFinder() {
  const [make, setMake] = useState("");
  const [model, setModel] = useState("");
  return (
    <form className="finder" action="/shop">
      <div className="finder-copy">
        <Icon name="car" />
        <h2>Find parts</h2>
        <p>By vehicle</p>
      </div>
      <label>
        Make
        <select
          name="make"
          value={make}
          onChange={(event) => {
            setMake(event.target.value);
            setModel("");
          }}
        >
          <option value="">Select make</option>
          {makes.map((item) => (
            <option key={item}>{item}</option>
          ))}
        </select>
      </label>
      <label>
        Model
        <select
          name="model"
          value={model}
          disabled={!models[make]?.length}
          onChange={(event) => setModel(event.target.value)}
        >
          <option value="">Select model</option>
          {models[make]?.map((item) => (
            <option key={item}>{item}</option>
          ))}
        </select>
      </label>
      <label>
        Category
        <select name="category">
          <option value="">All parts</option>
          <option>Brake Pads</option>
          <option>Brake Discs</option>
          <option>Bearings</option>
          <option>Spark Plugs</option>
          <option>Engine Oils</option>
          <option>Lights</option>
        </select>
      </label>
      <button className="button">
        <Icon name="search" />
        Find parts
      </button>
    </form>
  );
}
