//go:build go1.27

package main

import "fmt"

type medium interface{ Slug() string }
type service struct{}

func (service) Slug() string { return "service" }

type definition struct{ mediums []string }

// A generic METHOD: legal from Go 1.27. Does the build line raise this file's language past go.mod's 1.22?
func (d *definition) Medium[M medium]() { var m M; d.mediums = append(d.mediums, m.Slug()) }

func generic() { d := &definition{}; d.Medium[service](); fmt.Println("generic method under go1.27 build line:", d.mediums) }
